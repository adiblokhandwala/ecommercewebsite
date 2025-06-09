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
import {User} from "./schema.js"
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser"
import { Cart,Order } from "./schema.js"


const SECRET = "randomseed"; 

dotenv.config()

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express()
const port = 3000


await mongoose.connect("mongodb://localhost:27017/prod_test",{family:4})
app.use(cors({
  origin:"http://localhost:3001",
  credentials:true
}))
const upload = multer({dest:'uploads/'})
app.use(express.json())
app.use(cookieParser())



// console.log( Product.find({ $text: { $search: "watch" } }))


const authenticate = (req, res, next) => {
  const token = req.cookies.token;
  console.log("token",token)
  

  
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};



app.get('/', (req, res) => {
  res.send('Hello World!')
})


app.post('/upload',upload.single('image') ,async(req, res) => {
 
  try{

    const {name, price, company, category} = req.body;
    const img = fs.readFileSync(req.file.path);
    const product = new Product({
      name,
      price,companyname:company,category,
      image:{
        data:img,
        contentType: req.file.mimetype
      }
    });
    await product.save()
    res.status(201).send("Image and data uploaded")
  }
  catch(err){
    res.status(500).send(err)
  }
  
})

app.get("/data", async(req,res) => {
  try{
    const products = await Product.find(); // fetch all the products from the database

    //formatting the response to include the base64 image
    const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
  }catch(err){
    console.log(err)
    res.status(500).json({message:"Error fetching the products",error})
  }

}
)


app.get("/data/:id", async(req,res)=>{
  try{
    const product = await Product.findById(req.params.id);
    
    if(!product) return res.status(404).send("Product Not Found");

    const imagebase64 = `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`

    res.json({
      _id: product._id,
      name: product.name,
      price: product.price,
      companyname: product.companyname,
      category: product.category,
      image: imagebase64
    })

  }catch(err){
    res.status(500).send('Error Fetching the product')
  }
})


app.get("/data/category/:cname", async (req,res) =>{
  try{
    const products = await Product.find({category:`${req.params.cname}`}); // fetch all the products from the database

    //formatting the response to include the base64 image
    const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
  }catch(err){
    console.log(err)
    res.status(500).json({message:"Error fetching the products",error})
  }
})



app.get("/search", async(req,res) => {
  const query = req.query.query;
  // const products = await Product.find(
  //   {name: {$regex: query , $options: 'i'}}
  // );

  const products = await Product.find({ $text: { $search: query } },{score:{$meta:"textScore"}}).sort({score:{$meta:"textScore"}});

  const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
})



app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body; // amount in cents (e.g., $50.00 = 5000)
    console.log("request for rs. ",amount)
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      payment_method_types: ['card'], // or ['card', 'klarna', etc.]
    });

    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post("/register", async(req,res)=>{

  try{

    const {username, password, email, phone, address} = req.body
    const isUserExists = await User.findOne({username})
    if(isUserExists){
      return res.status(200).json({message:"userexists"})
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
    else{

      const hashedPassword = await bcrypt.hash(password,10)
      const user = new User({username, password: hashedPassword, email, phone, address})
      await user.save()
      res.json({message:"Success"})
    }
  }catch(e){
    res.status(500).json({"Status":"internal server error"})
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
    path:'/',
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

  if (!user) return res.status(401).json({message:"user not found"});

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({message:"Invalid credentials"});

  const token = jwt.sign({ userId: user._id }, SECRET, { expiresIn: "1h" });

  res.cookie("token", token, {
    httpOnly: true,
    secure: false,         // set to true in production (requires HTTPS)
    sameSite: "Lax",
    path:'/',
    maxAge: 60 * 60 * 1000 // 1 hour
  });

  console.log("done sending cookie")

  res.json({ message: "success" });
});

app.get("/dashboard", authenticate, async (req, res) => {
  console.log("req received for dashboard")
  let user = await User.findById(req.user.userId)
  res.json({userId:req.user.userId,username:user.username,message:`Welcome ${req.user.userId}`,email:user.email,phone:user.phone,address:user.address})
  
});

app.get("/isloggedin", authenticate, (req, res) => {
  console.log("req received suc")
  if(req.user){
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


app.post("/api/cart/add",async (req,res)=>{
  const {userid, item,quantity} = req.body
  console.log("\nCart : ",userid,item)

   const existingCart = await Cart.findOne({userid})
   
   if(existingCart){
    // existingCart.cartitems = [...existingCart.cartitems,{productid:item,quantity}]
    // await existingCart.save()

    const index = existingCart.cartitems.findIndex(
      (cartitem) => cartitem.productid === item
    ) //this checks if item already present in the cart or not 

    if(index !== -1){// if found
      existingCart.cartitems[index].quantity += quantity
    }else{// if not found
      existingCart.cartitems.push({productid:item,quantity})
    }

    await existingCart.save() //finally save



   }
   else{
    await Cart.create({userid,cartitems:[{productid:item,quantity}]})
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


app.post("/api/getcart", async(req,res)=> {

  const {userid} = req.body
  console.log("\nreq for getcart with id:  ",userid)

  const usercart = await Cart.findOne({userid})
  if(usercart){
    console.log("found")
    res.json({userid:usercart.userid,cartitems:usercart.cartitems})
  }
  else{
    res.json({"message":"error getting the cart"})
  }

})

app.post("/addorder",async(req,res)=>{
  const {userid,cart,total,email,phone,address} = req.body
  const order =  new Order({userid:userid,cartitems:cart,amount:total,status:"pending",email:email,phone:phone,address:address})
  await order.save()
  res.status(200).json({"status":"done","order_id":order._id})
  
})




app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

