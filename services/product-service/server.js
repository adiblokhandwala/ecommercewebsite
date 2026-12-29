// PRODUCT SERVICE: owns the "products" collection and its Redis cache.
import express from "express"
import mongoose from "mongoose"
import multer from "multer"
import Product from "./schema.js"
import { redis, invalidateProducts } from "./cache.js"

await mongoose.connect(process.env.MONGO_URI, { family: 4 })

const app = express()
app.use(express.json())

// Keep the uploaded image in memory only until it is saved in MongoDB, so no temp files are left behind
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

const formatProduct = (product) => ({
  _id: product._id,
  name: product.name,
  price: product.price,
  company: product.companyname,
  category: product.category,
  image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
})

app.get('/health', (req, res) => res.json({ service: "product-service", status: "ok" }))


// ---------- PUBLIC (reached through nginx) ----------

app.get("/data", async (req, res) => {
  const cacheKey = "products:all"

  // 1. Look in the cache first. If Redis is down, treat it as a MISS
  let cached = null
  try {
    cached = await redis.get(cacheKey)
  } catch {
    console.log("Redis unavailable, falling back to MongoDB")
  }
  if (cached) {
    console.log("cache HIT")
    res.set("Content-Type", "application/json")
    return res.send(cached)
  }

  // 2. Not cached: read from MongoDB
  console.log("cache MISS")
  const products = (await Product.find()).map(formatProduct)

  // 3. Save it for next time in the background. The user doesn't wait for this
  redis.set(cacheKey, JSON.stringify(products), { EX: 300 })
    .catch(() => console.log("Could not write to cache"))

  res.json(products)
})

app.get("/data/category/:cname", async (req, res) => {
  const products = await Product.find({ category: req.params.cname })
  res.json(products.map(formatProduct))
})

app.get("/data/:id", async (req, res) => {
  const product = mongoose.isValidObjectId(req.params.id) && await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ error: "Product Not Found" })

  const { company, ...rest } = formatProduct(product)
  res.json({ ...rest, companyname: company }) // the product page expects "companyname"
})

app.get("/search", async (req, res) => {
  const query = String(req.query.query ?? "")
  const score = { score: { $meta: "textScore" } }
  const products = await Product.find({ $text: { $search: query } }, score).sort(score)
  res.json(products.map(formatProduct))
})

app.post('/upload', upload.single('image'), async (req, res) => {
  const { name, price, company, category } = req.body
  if (!req.file) return res.status(400).json({ error: "Image is required" })

  await Product.create({
    name, price, companyname: company, category,
    image: { data: req.file.buffer, contentType: req.file.mimetype }
  })
  await invalidateProducts()
  res.status(201).send("Image and data uploaded")
})

app.put('/upload', upload.single('image'), async (req, res) => {
  const { name, price, company, category, id } = req.body
  const updates = {}
  if (name) updates.name = name
  if (price) updates.price = Number(price) // Ensure it's a number
  if (company) updates.companyname = company
  if (category) updates.category = category
  if (req.file) updates.image = { data: req.file.buffer, contentType: req.file.mimetype }

  const updated = await Product.findByIdAndUpdate(id, { $set: updates }, { runValidators: true })
  if (!updated) return res.status(404).send("product not found")

  await invalidateProducts()
  res.status(201).send("Image and data uploaded")
})

app.post("/deleteitem", async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.body.id)
  if (!deleted) return res.status(404).json({ message: "not found" })
  await invalidateProducts()
  res.status(200).json({ message: "done" })
})


// ---------- INTERNAL (other services only, nginx does not expose these) ----------

// order-service asks for the real prices here. { ids: [...] } -> { prices: { id: price } }
app.post("/internal/prices", async (req, res) => {
  const ids = (req.body?.ids ?? []).filter((id) => mongoose.isValidObjectId(id))
  const products = await Product.find({ _id: { $in: ids } }).select("price") // without the large images
  res.json({ prices: Object.fromEntries(products.map((p) => [p._id.toString(), p.price])) })
})


app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.message })
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})

app.listen(3001, () => console.log("product-service listening on port 3001"))
