// ORDER SERVICE: checkout, Stripe payments, and the "orders" collection (sharded by userid).
// The only service that has the Stripe key.
// nginx has already checked the login for every route here and puts the user's id in X-User-Id.
import express from "express"
import mongoose from "mongoose"
import Stripe from "stripe"
import { Order } from "./schema.js"
import { callService, breakerStatus } from "./callService.js"

const { MONGO_URI, STRIPE_SECRET_KEY, USER_SERVICE_URL, PRODUCT_SERVICE_URL, CART_SERVICE_URL } = process.env

// Stripe's own library has retries built in, and makes sure a retry never creates a second payment
const stripe = new Stripe(STRIPE_SECRET_KEY, { timeout: 15000, maxNetworkRetries: 2 })

await mongoose.connect(MONGO_URI, { family: 4 })

const app = express()
app.use(express.json())

app.get('/health', (req, res) => res.json({
  service: "order-service", status: "ok",
  breakers: breakerStatus(USER_SERVICE_URL, PRODUCT_SERVICE_URL, CART_SERVICE_URL)
}))


// An error whose message is safe to show to the customer
class CheckoutError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Calls another service and turns any error answer into an exception
const askService = async (baseUrl, path, options) => {
  const { status, data } = await callService(baseUrl, path, options)
  if (status === 404) throw new CheckoutError(401, "Please log in again")
  if (status >= 400) throw new Error(`${baseUrl}${path} answered ${status}`)
  return data
}

// Works out what is being bought and what it costs.
// Prices always come from product-service, never from the browser, because anything
// the browser sends can be edited by the user.
//   items given     -> "Buy Now" (one specific product)
//   items not given -> pay for the cart saved in cart-service
const priceCheckout = async (userid, items) => {
  let source = "buy_now"
  if (!items) {
    source = "cart"
    items = (await askService(CART_SERVICE_URL, `/internal/carts/${userid}`)).cartitems
  }
  if (!Array.isArray(items)) throw new CheckoutError(400, "Invalid items")

  const cartitems = items
    .map((item) => ({ productid: String(item?.productid), quantity: Number(item?.quantity) }))
    .filter((item) => item.quantity !== 0) // the cart keeps items that were reduced to 0

  if (cartitems.length === 0) throw new CheckoutError(400, "Your cart is empty")

  for (const item of cartitems) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new CheckoutError(400, "Invalid product or quantity")
    }
  }

  const { prices } = await askService(PRODUCT_SERVICE_URL, "/internal/prices", {
    method: "POST",
    body: { ids: cartitems.map((item) => item.productid) },
    safeToRetry: true // only reads prices
  })

  let cents = 0
  for (const item of cartitems) {
    if (!Object.hasOwn(prices, item.productid)) {
      throw new CheckoutError(409, "A product in your order is no longer available")
    }
    // Stripe wants whole cents: $50.00 = 5000. Math.round is needed because 19.99 * 100 = 1998.9999999999998
    cents += Math.round(prices[item.productid] * 100) * item.quantity
  }

  return { source, cartitems, cents }
}

const sendCheckoutError = (res, err) => {
  if (err.status && !err.type) return res.status(err.status).json({ error: err.message })
  console.error("Payment error:", err)
  // Stripe's "invalid request" messages (e.g. amount too large) help the customer; hide everything else
  if (err.type === "StripeInvalidRequestError" && err.code?.startsWith("amount_")) {
    return res.status(400).json({ error: err.message })
  }
  res.status(500).json({ error: "Could not process the payment. Please try again." })
}


// Total to show on the checkout page. Same pricing function as the real charge, so they always match
app.post('/checkout-total', async (req, res) => {
  try {
    const { cents } = await priceCheckout(req.get("X-User-Id"), req.body?.items)
    res.json({ total: cents / 100 })
  } catch (err) {
    sendCheckoutError(res, err)
  }
})


// Step 1: tell Stripe how much we want to charge, and save the order as unpaid
app.post('/create-payment-intent', async (req, res) => {
  try {
    const userid = req.get("X-User-Id")
    const { source, cartitems, cents } = await priceCheckout(userid, req.body?.items)
    const user = await askService(USER_SERVICE_URL, `/internal/users/${userid}`)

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
app.post("/addorder", async (req, res) => {
  try {
    const userid = req.get("X-User-Id")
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
    // The money is already taken, so a cart-service problem must not make the order look failed
    if (newlyPaid && source === "cart") {
      await askService(CART_SERVICE_URL, `/internal/carts/${userid}`, { method: "DELETE" })
        .catch((err) => console.error("Order is paid, but the cart was not emptied:", err.message))
    }

    res.status(200).json({ status: "done", order_id })
  } catch (err) {
    sendCheckoutError(res, err)
  }
})


app.listen(3001, () => console.log("order-service listening on port 3001"))
