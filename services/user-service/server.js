// USER SERVICE: owns the "users" collection (profiles and password hashes).
// Password hashes never leave this service: others can only ask "is this password right?"
import express from "express"
import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import { User } from "./schema.js"

await mongoose.connect(process.env.MONGO_URI, { family: 4 })

const app = express()
app.use(express.json())

app.get('/health', (req, res) => res.json({ service: "user-service", status: "ok" }))

// Returns which detail is already taken, or null
const findTaken = async ({ username, email, phone }) => {
  if (username && await User.exists({ username: String(username) })) return "userexists"
  if (email && await User.exists({ email: String(email) })) return "emailexists"
  if (phone && await User.exists({ phone: String(phone) })) return "phoneexists"
  return null
}

const createUser = async ({ username, password, email, phone, address } = {}) => {
  if (!username || !password) return { status: 400, message: "Username and password are required" }
  const taken = await findTaken({ username, email, phone })
  if (taken) return { status: 200, message: taken }

  const hashedPassword = await bcrypt.hash(String(password), 10)
  await User.create({ username, password: hashedPassword, email, phone, address })
  return { status: 200, message: "Success" }
}


// ---------- PUBLIC (reached through nginx) ----------

app.post("/register", async (req, res) => {
  const { status, message } = await createUser(req.body)
  res.status(status).json({ message })
})

// nginx has already checked the login and puts the user's id in X-User-Id
app.get("/dashboard", async (req, res) => {
  const userId = req.get("X-User-Id")
  const user = await User.findById(userId)
  if (!user) return res.status(404).json({ error: "User not found" })
  res.json({
    userId, username: user.username, message: `Welcome ${userId}`,
    email: user.email, phone: user.phone, address: user.address
  })
})


// ---------- INTERNAL (other services only, nginx does not expose these) ----------

app.post("/internal/users", async (req, res) => {
  const { status, message } = await createUser(req.body)
  res.status(status).json({ message })
})

app.post("/internal/users/check-available", async (req, res) => {
  res.json({ message: (await findTaken(req.body ?? {})) ?? "available" })
})

app.post("/internal/users/check-password", async (req, res) => {
  const { password, usernameOnly } = req.body
  const identifier = String(req.body.identifier)

  const user = await User.findOne(usernameOnly
    ? { username: identifier }
    : { $or: [{ username: identifier }, { email: identifier }, { phone: identifier }] })
  if (!user) return res.status(401).json({ message: "user not found" })

  const valid = await bcrypt.compare(String(password), user.password)
  if (!valid) return res.status(401).json({ message: "Invalid credentials" })

  res.json({ userId: user._id })
})

app.put("/internal/users/password", async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" })

  const hashedPassword = await bcrypt.hash(String(password), 10)
  const updated = await User.findOneAndUpdate({ email: String(email) }, { $set: { password: hashedPassword } })
  if (!updated) return res.status(404).json({ message: "User not found" })
  res.json({ message: "Password updated" })
})

app.get("/internal/users/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: "User not found" })
  const user = await User.findById(req.params.id).select("email phone address")
  if (!user) return res.status(404).json({ error: "User not found" })
  res.json({ email: user.email, phone: user.phone, address: user.address })
})


app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})

app.listen(3001, () => console.log("user-service listening on port 3001"))
