import express from "express"
import Product from "./schema.js"
import mongoose from "mongoose"
import multer from "multer"
import fs from "fs"
import cors from "cors"
import { error } from "console"
import Stripe from "stripe"
import dotenv from 'dotenv'
import bcrypt from "bcryptjs"
import { User } from "./schema.js"
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser"
import { Cart, Order, PendingUser } from "./schema.js"
import nodemailer from "nodemailer"
import { redis,invalidateProducts } from "./cache.js"


dotenv.config()

// Signs the login cookies. Whoever knows it can log in as any user, so it lives in .env, not in the code
const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  console.error("JWT_SECRET is missing. Add it to backend/.env");
  process.exit(1);
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express()
const port = 3001


await mongoose.connect(process.env.MONGO_URI, { family: 4 })
app.use(cors({
  origin:"http://localhost:3000",
  credentials:true
}))

// app.use(cors({
//   origin: function (origin, callback) {
//     callback(null, origin); // Accept all origins
//   },
//   credentials: true,
// }));

// app.use(cors({
//   origin: true, // Automatically reflects the request origin
//   credentials: true,
// }));


const upload = multer({ dest: 'uploads/' })
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }));


const sendEmail = (email, msg) => {
  const mailOptions = {
    from: `Adib Lokhandwala <${process.env.GMAIL_USER}>`, // Sender address (my gmail id)
    to: email,             // List of receivers
    subject: 'Verification code! ✔',           // Subject line
    text: msg, // Plain text body
    // html: '<b>This is an HTML email sent from a Node.js script.</b>' // HTML body
  };
  console.log("sending mail triggered")
  console.log('Sending email...');
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Error sending email: ', error);
    } else {
      console.log('Email sent successfully!');
      console.log('Message ID: ', info.messageId);
      console.log('Preview URL: ', nodemailer.getTestMessageUrl(info)); // URL to preview the sent email
    }
  });
}


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,       // Your Gmail email address from .env
    pass: process.env.GMAIL_APP_PASSWORD // The App Password from .env
  }
});




// console.log( Product.find({ $text: { $search: "watch" } }))


const authenticate = (req, res, next) => {
  const token = req.cookies.token;
  console.log("token is", token)



  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, SECRET);
    console.log(decoded)
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};


const authenticatereset = (req, res, next) => {
  const token = req.cookies.resettoken;
  console.log("reset token is", token)



  if (!token) return res.status(401).json({ error: "Unauthorized", message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.credentials = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};


app.get('/', (req, res) => {
  res.send('Hello World!')
})


app.post('/upload', upload.single('image'), async (req, res) => {

  try {

    const { name, price, company, category } = req.body;
    const img = fs.readFileSync(req.file.path);
    const product = new Product({
      name,
      price, companyname: company, category,
      image: {
        data: img,
        contentType: req.file.mimetype
      }
    });
    await product.save()
    await invalidateProducts()
    res.status(201).send("Image and data uploaded")
  }
  catch (err) {
    res.status(500).send(err)
  }

})

app.put('/upload', upload.single('image'), async (req, res) => {

  try {

    const { name, price, company, category, id } = req.body;
    console.log(name, price, company, category, id)
    const updates = {}
    // const img = fs.readFileSync(req.file.path);
    if (name) updates.name = name;
    if (price) updates.price = Number(price); // Ensure it's a number
    if (company) updates.companyname = company;
    if (category) updates.category = category;

    if (req.file) {
      const imgPath = req.file.path;
      const img = fs.readFileSync(req.file.path);

      updates.image = {
        data: img,
        contentType: req.file.mimetype,
      };
      // Delete uploaded file from 'uploads/' folder
      fs.unlink(imgPath, (err) => {
        if (err) console.error("Failed to delete temp file:", err);
      });
    }
    console.log(updates)
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).send("product not found");
    }
    await invalidateProducts()
    res.status(201).send("Image and data uploaded")
  }
  catch (err) {
    console.log(err)
    res.status(500).send(err)
  }

})

// app.get("/data", async (req, res) => {
//   try {
//     console.log("request received for data in end-point /data")
//     console.time("/data fetch")
//     const products = await Product.find(); // fetch all the products from the database

//     //formatting the response to include the base64 image
//     const formattedProducts = products.map((product) => ({
//       _id: product._id,
//       name: product.name,
//       price: product.price,
//       company: product.companyname,
//       category: product.category,
//       image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
//     }))
//     console.timeEnd("/data fetch")

//     res.json(formattedProducts);
//   } catch (err) {
//     console.log(err)
//     res.status(500).json({ message: "Error fetching the products", error })
//   }

// }
// )

app.get("/data", async (req, res) => {
  try {
    console.time("/data fetch")
    const cacheKey = "products:all"

    // Look in the cache first. If Redis is down, treat it as a MISS
    let cached = null
    try {
      cached = await redis.get(cacheKey)
    } catch (e) {
      console.log("Redis unavailable, falling back to MongoDB")
    }
    if (cached) {
      console.log("cache HIT")
      console.timeEnd("/data fetch")
      res.set("Content-Type", "application/json")
      return res.send(cached)
    }

    
    console.log("cache MISS")
    const products = await Product.find();
    const formattedProducts = products.map((product) => ({
      _id: product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))

    // 3. Save it for next time in the background. The user doesn't wait for this
    redis.set(cacheKey, JSON.stringify(formattedProducts), { EX: 300 })
      .catch(() => console.log("Could not write to cache"))

    console.timeEnd("/data fetch")
    res.json(formattedProducts);
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: "Error fetching the products", error })
  }
})

app.post("/deleteitem", async (req, res) => {
  const { id } = req.body
  try {
    const deletedProduct = await Product.findByIdAndDelete(id)
    if (deletedProduct) {
      await invalidateProducts()
      res.status(200).json({ "message": "done" })
    } else {
      res.status(404).json({ "message": "not found" })
    }
  } catch (e) {
    console.log(e)
  }
})


app.get("/data/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).send("Product Not Found");

    const imagebase64 = `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`

    res.json({
      _id: product._id,
      name: product.name,
      price: product.price,
      companyname: product.companyname,
      category: product.category,
      image: imagebase64
    })

  } catch (err) {
    res.status(500).send('Error Fetching the product')
  }
})


app.get("/data/category/:cname", async (req, res) => {
  try {
    const products = await Product.find({ category: `${req.params.cname}` }); // fetch all the products from the database

    //formatting the response to include the base64 image
    const formattedProducts = products.map((product) => ({
      _id: product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: "Error fetching the products", error })
  }
})



app.get("/search", async (req, res) => {
  const query = req.query.query;
  // const products = await Product.find(
  //   {name: {$regex: query , $options: 'i'}}
  // );

  const products = await Product.find({ $text: { $search: query } }, { score: { $meta: "textScore" } }).sort({ score: { $meta: "textScore" } });

  const formattedProducts = products.map((product) => ({
    _id: product._id,
    name: product.name,
    price: product.price,
    company: product.companyname,
    category: product.category,
    image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
  }))
  res.json(formattedProducts);
})



// ---------- PAYMENT ----------

// An error whose message is safe to show to the customer
class CheckoutError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Works out what is being bought and what it costs.
// Prices always come from OUR database, never from the browser, because anything
// the browser sends can be edited by the user.
//   items given     -> "Buy Now" (one specific product)
//   items not given -> pay for the cart saved in the database
const priceCheckout = async (userid, items) => {
  let source = "buy_now"
  if (!items) {
    source = "cart"
    const usercart = await Cart.findOne({ userid })
    items = usercart ? usercart.cartitems : []
  }
  if (!Array.isArray(items)) throw new CheckoutError(400, "Invalid items")

  const cartitems = items
    .map((item) => ({ productid: String(item?.productid), quantity: Number(item?.quantity) }))
    .filter((item) => item.quantity !== 0) // the cart keeps items that were reduced to 0

  if (cartitems.length === 0) throw new CheckoutError(400, "Your cart is empty")

  for (const item of cartitems) {
    if (!mongoose.isValidObjectId(item.productid) || !Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new CheckoutError(400, "Invalid product or quantity")
    }
  }

  // Only fetch the price, not the (large) product images
  const products = await Product.find({ _id: { $in: cartitems.map((item) => item.productid) } }).select("price")
  const priceOf = new Map(products.map((product) => [product._id.toString(), product.price]))

  let cents = 0
  for (const item of cartitems) {
    if (!priceOf.has(item.productid)) {
      throw new CheckoutError(409, "A product in your order is no longer available")
    }
    // Stripe wants whole cents: $50.00 = 5000. Math.round is needed because 19.99 * 100 = 1998.9999999999998
    cents += Math.round(priceOf.get(item.productid) * 100) * item.quantity
  }

  return { source, cartitems, cents }
}

const sendCheckoutError = (res, err) => {
  if (err instanceof CheckoutError) return res.status(err.status).json({ error: err.message })
  console.error("Payment error:", err)
  // Stripe's "invalid request" messages (e.g. amount too large) help the customer; hide everything else
  if (err.type === "StripeInvalidRequestError" && err.code?.startsWith("amount_")) {
    return res.status(400).json({ error: err.message })
  }
  res.status(500).json({ error: "Could not process the payment. Please try again." })
}


// Total to show on the checkout page. Same pricing function as the real charge, so they always match
app.post('/checkout-total', authenticate, async (req, res) => {
  try {
    const { cents } = await priceCheckout(req.user.userId, req.body?.items)
    res.json({ total: cents / 100 })
  } catch (err) {
    sendCheckoutError(res, err)
  }
})


// Step 1: tell Stripe how much we want to charge, and save the order as unpaid
app.post('/create-payment-intent', authenticate, async (req, res) => {
  try {
    const userid = req.user.userId
    const { source, cartitems, cents } = await priceCheckout(userid, req.body?.items)
    const user = await User.findById(userid)
    if (!user) throw new CheckoutError(401, "Please log in again")

    const order = new Order({
      userid, cartitems, amount: cents / 100, status: "awaiting_payment",
      email: user.email, phone: user.phone, address: user.address
    })

    const paymentIntent = await stripe.paymentIntents.create({
      amount: cents,
      currency: 'usd',
      payment_method_types: ['card'], // or ['card', 'klarna', etc.]
      description: `Order ${order._id}`,
      metadata: { order_id: order._id.toString(), userid, source } // links the payment to the order
    });

    await order.save()
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    sendCheckoutError(res, err)
  }
});


// Step 2: the browser says "I have paid". We check that with Stripe before marking the order as paid
app.post("/addorder", authenticate, async (req, res) => {
  try {
    const userid = req.user.userId
    const { paymentIntentId } = req.body ?? {}
    if (typeof paymentIntentId !== "string" || !paymentIntentId.startsWith("pi_")) {
      throw new CheckoutError(400, "Invalid payment")
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    const { order_id, userid: payer, source } = paymentIntent.metadata

    if (payer !== userid) throw new CheckoutError(403, "This payment belongs to another account")
    if (paymentIntent.status !== "succeeded") throw new CheckoutError(402, "Payment has not been completed")

    // userid is the shard key of "orders", so including it sends this to one shard instead of all of them.
    // Matching on "awaiting_payment" makes it safe to call this twice for the same payment.
    const newlyPaid = await Order.findOneAndUpdate(
      { _id: order_id, userid, status: "awaiting_payment" },
      { $set: { status: "paid" } }
    )
    if (!newlyPaid && !(await Order.exists({ _id: order_id, userid }))) {
      throw new CheckoutError(404, "Order not found")
    }

    // Empty the cart only if the cart is what was paid for ("Buy Now" must leave it alone)
    if (newlyPaid && source === "cart") {
      await Cart.updateOne({ userid }, { $set: { cartitems: [] } })
    }

    res.status(200).json({ status: "done", order_id })
  } catch (err) {
    sendCheckoutError(res, err)
  }
})


app.post("/register", async (req, res) => {

  try {

    const { username, password, email, phone, address } = req.body
    const isUserExists = await User.findOne({ username })
    if (isUserExists) {
      return res.status(200).json({ message: "userexists" })
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.json({ message: 'emailexists' });
    }

    // Check if phone exists
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      return res.json({ message: 'phoneexists' });
    }
    else {

      const hashedPassword = await bcrypt.hash(password, 10)
      const user = new User({ username, password: hashedPassword, email, phone, address })
      await user.save()
      res.json({ message: "Success" })
    }
  } catch (e) {
    res.status(500).json({ "Status": "internal server error" })
  }
})

app.post("/login", async (req, res) => {
  console.log("request received in login")
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) return res.status(401).send("Invalid credentials");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).send("Invalid credentials");

  const token = jwt.sign({ userId: user._id }, SECRET, { expiresIn: "1h" });

  res.cookie("token", token, {
    httpOnly: true,
    secure: false,         // set to true in production (requires HTTPS)
    sameSite: "Lax",
    path: '/',
    maxAge: 60 * 60 * 1000 // 1 hour
  });

  res.json({ message: "Logged in successfully" });
});


app.post("/login1", async (req, res) => {
  console.log("request received in login 1")
  const { identifier, password } = req.body;

  // const user = await User.findOne({ username });
  const user = await User.findOne({
    $or: [
      { username: identifier },
      { email: identifier },
      { phone: identifier }
    ]
  });

  if (!user) return res.status(401).json({ message: "user not found" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ userId: user._id }, SECRET, { expiresIn: "1h" });

  res.cookie("token", token, {
    httpOnly: true,
    secure: false,         // set to true in production (requires HTTPS)
    sameSite: "Lax",
    path: '/',
    maxAge: 60 * 60 * 1000 // 1 hour
  });

  console.log("done sending cookie")

  res.json({ message: "success" });
});

app.get("/dashboard", authenticate, async (req, res) => {
  console.log("req received for dashboard")
  let user = await User.findById(req.user.userId)
  res.json({ userId: req.user.userId, username: user.username, message: `Welcome ${req.user.userId}`, email: user.email, phone: user.phone, address: user.address })

});

app.get("/isloggedin", authenticate, (req, res) => {
  console.log("req received suc")
  if (req.user) {
    res.send(true)
  }

});

app.get("/logout", authenticate, (req, res) => {

  res.clearCookie('token', {
    httpOnly: true,
    secure: false,    // match your login cookie secure setting
    sameSite: 'Lax',
    path: '/',
  });
  res.status(200).json({ message: 'Logged out' });


});


app.post("/api/cart/add", async (req, res) => {
  const { userid, item, quantity } = req.body
  console.log("\nCart : ", userid, item)

  const existingCart = await Cart.findOne({ userid })

  if (existingCart) {
    // existingCart.cartitems = [...existingCart.cartitems,{productid:item,quantity}]
    // await existingCart.save()

    const index = existingCart.cartitems.findIndex(
      (cartitem) => cartitem.productid === item
    ) //this checks if item already present in the cart or not 

    if (index !== -1) {// if found
      existingCart.cartitems[index].quantity += quantity
    } else {// if not found
      existingCart.cartitems.push({ productid: item, quantity })
    }

    await existingCart.save() //finally save



  }
  else {
    await Cart.create({ userid, cartitems: [{ productid: item, quantity }] })
  }

  res.status(200).json({ message: "Cart updated" });

})


app.post("/api/cart/clear", async (req, res) => {
  const { userid } = req.body;
  console.log("Clear cart request for userid:", userid);

  try {
    const usercart = await Cart.findOne({ userid });

    if (usercart) {
      usercart.cartitems = []; // Clear cart items
      await usercart.save();
      return res.status(200).json({ message: "Cart cleared" });
    } else {
      return res.status(404).json({ message: "Cart not found" });
    }
  } catch (err) {
    console.error("Error clearing cart:", err);
    return res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/getcart", async (req, res) => {

  const { userid } = req.body
  console.log("\nreq for getcart with id:  ", userid)

  const usercart = await Cart.findOne({ userid })
  if (usercart) {
    console.log("found")
    res.json({ userid: usercart.userid, cartitems: usercart.cartitems })
  }
  else {
    res.json({ "message": "error getting the cart" })
  }

})

app.post("/send-verification", async (req, res) => {
  const { email, phone, username, password, address } = req.body;
  console.log("request received")

  const isUserExists = await User.findOne({ username })
  if (isUserExists) {
    return res.status(200).json({ message: "userexists" })
  }

  const emailExists = await User.findOne({ email });
  if (emailExists) {
    return res.json({ message: 'emailexists' });
  }

  // Check if phone exists
  const phoneExists = await User.findOne({ phone });
  if (phoneExists) {
    return res.json({ message: 'phoneexists' });
  }
  else {


    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Save in PendingUser
    await PendingUser.create({ email, phone, username, password, address, verificationCode: code });

    // Send code via email or SMS (pseudo code)
    if (email) sendEmail(email, `Your code is: ${code}`);
    // else sendSMS(phone, `Your code is: ${code}`);

    res.json({ message: "Verification code sent" });
  }
});


app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  console.log("request received for forgot password")



  const emailExists = await User.findOne({ email });
  console.log(email)
  if (!emailExists) {
    return res.json({ message: 'noemailexists' });
  }


  else {

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(email)

    // Save in PendingUser
    await PendingUser.create({ email, verificationCode: code });

    // Send code via email or SMS (pseudo code)
    if (email) sendEmail(email, `Your code is: ${code}`);
    // else sendSMS(phone, `Your code is: ${code}`);

    res.json({ message: "Verification code sent" });
  }
});


app.post("/verify-code", async (req, res) => {
  const { emailOrPhone, code } = req.body;


  const pending = await PendingUser.findOne({
    $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
    verificationCode: code
  });

  if (!pending) return res.json({ message: "Invalid or expired code" });

  let password = await bcrypt.hash(pending.password, 10)

  // Move to official User collection
  const user = await User.create({
    email: pending.email,
    phone: pending.phone,
    username: pending.username,
    password: password, // hash this in production
    address: pending.address,
  });

  // Delete from PendingUser
  await PendingUser.deleteOne({ _id: pending._id });

  res.json({ message: "Signup complete", user });
});

app.post("/verify-code-fgp", async (req, res) => {
  const { emailOrPhone, code } = req.body;


  const pending = await PendingUser.findOne({
    $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
    verificationCode: code
  });

  if (!pending) return res.json({ message: "Invalid or expired code" });

  const token = jwt.sign({ email: emailOrPhone }, SECRET, { expiresIn: "10m" });

  res.cookie("resettoken", token, {
    httpOnly: true,
    secure: false,         // set to true in production (requires HTTPS)
    sameSite: "Lax",
    path: '/',
    maxAge: 60 * 60 * 1000 // 1 hour
  });


  // Delete from PendingUser
  await PendingUser.deleteMany({ email: pending.email });

  res.json({ message: "verified" });
});


app.get("/fgp-mail", authenticatereset, (req, res) => {
  // res.json({hi:"hello"})
  res.json({ message: "verified", email: req.credentials.email })
})


app.post("/change-password", async (req, res) => {
  try {

    let { email, password } = req.body
    const hashedPassword = await bcrypt.hash(password, 10)
    const updatedUser = await User.findOneAndUpdate(
      { email: email },
      { $set: { password: hashedPassword } },
      { new: true }
    )
    if (!updatedUser) {
      // This is an edge case, but good to handle. It means the email in a valid token
      // doesn't correspond to any user in the DB (e.g., user was deleted).
      return res.status(404).json({ message: "User not found" });
    }

    res.clearCookie('resettoken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      path: '/'
    });

    res.status(200).json({ message: "Password has been changed successfully." });
  } catch (error) {
    console.error("Error in /change-password-secure:", error);
    res.status(500).json({ message: "An internal server error occurred." });
  }
})


app.get("/send-email", async (req, res) => {
  console.log("sending mail triggered")
  console.log('Sending email...');
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Error sending email: ', error);
    } else {
      console.log('Email sent successfully!');
      console.log('Message ID: ', info.messageId);
      console.log('Preview URL: ', nodemailer.getTestMessageUrl(info)); // URL to preview the sent email
    }
  });
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

