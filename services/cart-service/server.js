// CART SERVICE: owns the "carts" collection (sharded by userid).
// Every query includes userid, so MongoDB only has to ask one shard.
import express from "express"
import mongoose from "mongoose"
import { Cart } from "./schema.js"

await mongoose.connect(process.env.MONGO_URI, { family: 4 })

const app = express()
app.use(express.json())

app.get('/health', (req, res) => res.json({ service: "cart-service", status: "ok" }))


// ---------- PUBLIC (reached through nginx) ----------

app.post("/api/cart/add", async (req, res) => {
  const { item } = req.body
  const userid = String(req.body.userid)
  const quantity = Number(req.body.quantity)
  if (!mongoose.isValidObjectId(item) || !Number.isInteger(quantity)) {
    return res.status(400).json({ message: "Invalid product or quantity" })
  }

  const cart = await Cart.findOne({ userid }) ?? new Cart({ userid, cartitems: [] })
  const existing = cart.cartitems.find((cartitem) => cartitem.productid === item)
  if (existing) existing.quantity += quantity
  else cart.cartitems.push({ productid: item, quantity })
  await cart.save()

  res.status(200).json({ message: "Cart updated" })
})

const clearCart = (userid) =>
  Cart.updateOne({ userid: String(userid) }, { $set: { cartitems: [] } })

app.post("/api/cart/clear", async (req, res) => {
  const { matchedCount } = await clearCart(req.body.userid)
  if (matchedCount === 0) return res.status(404).json({ message: "Cart not found" })
  res.status(200).json({ message: "Cart cleared" })
})

app.post("/api/getcart", async (req, res) => {
  const cart = await Cart.findOne({ userid: String(req.body.userid) })
  if (!cart) return res.json({ message: "error getting the cart" })
  res.json({ userid: cart.userid, cartitems: cart.cartitems })
})


// ---------- INTERNAL (other services only, nginx does not expose these) ----------

app.get("/internal/carts/:userid", async (req, res) => {
  const cart = await Cart.findOne({ userid: req.params.userid })
  res.json({ cartitems: cart?.cartitems ?? [] })
})

app.delete("/internal/carts/:userid", async (req, res) => {
  await clearCart(req.params.userid)
  res.json({ message: "Cart cleared" })
})


app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: "Internal server error" })
})

app.listen(3001, () => console.log("cart-service listening on port 3001"))
