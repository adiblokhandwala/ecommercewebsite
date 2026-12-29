// AUTH SERVICE: login, logout, sign-up codes and password resets.
// The only service that knows JWT_SECRET, so the only one that can create or check a login cookie.
// It does not store users. It asks user-service for that.
import express from "express"
import cookieParser from "cookie-parser"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import nodemailer from "nodemailer"
import { randomInt } from "crypto"
import { PendingUser } from "./schema.js"
import { callService, breakerStatus } from "./callService.js"

const { MONGO_URI, JWT_SECRET, GMAIL_USER, GMAIL_APP_PASSWORD, USER_SERVICE_URL } = process.env
if (!JWT_SECRET) {
  console.error("JWT_SECRET is missing. Run scripts/setup.ps1 to create it")
  process.exit(1)
}

await mongoose.connect(MONGO_URI, { family: 4 })

const app = express()
app.use(express.json())
app.use(cookieParser())

const cookieOptions = {
  httpOnly: true,
  secure: false,         // set to true in production (requires HTTPS)
  sameSite: "Lax",
  path: '/',
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
})

// Not awaited: the user does not have to wait for Gmail
const sendCode = (email, code) => {
  transporter.sendMail({
    from: `Adib Lokhandwala <${GMAIL_USER}>`,
    to: email,
    subject: 'Verification code! ✔',
    text: `Your code is: ${code}`,
  })
    .then((info) => console.log('Email sent:', info.messageId))
    .catch((err) => console.error('Error sending email:', err.message))
}

const newCode = () => randomInt(100000, 1000000).toString() // 6 digits

// Checks a token cookie. Returns its contents, or null after answering with an error
const readToken = (req, res, cookieName) => {
  const token = req.cookies[cookieName]
  if (!token) {
    res.status(401).json({ error: "Unauthorized", message: "Unauthorized" })
    return null
  }
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    res.status(403).json({ error: "Invalid or expired token" })
    return null
  }
}

app.get('/health', (req, res) => res.json({
  service: "auth-service", status: "ok", breakers: breakerStatus(USER_SERVICE_URL)
}))


// Called by nginx before every request that needs a login (see "auth_request" in nginx.conf).
// The answer's X-User-Id header tells the other services who is logged in.
app.get('/internal/verify', (req, res) => {
  const decoded = readToken(req, res, "token")
  if (!decoded) return
  if (!decoded.userId) return res.status(403).json({ error: "Invalid or expired token" })
  res.set("X-User-Id", decoded.userId).status(204).end()
})


// ---------- LOGIN / LOGOUT ----------

const login = async (res, identifier, password, successMessage, usernameOnly) => {
  const { status, data } = await callService(USER_SERVICE_URL, "/internal/users/check-password", {
    method: "POST",
    body: { identifier, password, usernameOnly },
    safeToRetry: true // only checks, changes nothing
  })
  if (status !== 200) return res.status(status).json({ message: data.message ?? data.error })

  const token = jwt.sign({ userId: data.userId }, JWT_SECRET, { expiresIn: "1h" })
  res.cookie("token", token, { ...cookieOptions, maxAge: 60 * 60 * 1000 }) // 1 hour
  res.json({ message: successMessage })
}

// login with username
app.post("/login", (req, res) =>
  login(res, req.body?.username, req.body?.password, "Logged in successfully", true))

// login with username, email or phone
app.post("/login1", (req, res) =>
  login(res, req.body?.identifier, req.body?.password, "success", false))

app.get("/isloggedin", (req, res) => {
  if (readToken(req, res, "token")) res.send(true)
})

app.get("/logout", (req, res) => {
  if (!readToken(req, res, "token")) return
  res.clearCookie('token', cookieOptions)
  res.status(200).json({ message: 'Logged out' })
})


// ---------- SIGN UP WITH EMAIL CODE ----------

app.post("/send-verification", async (req, res) => {
  const { email, phone, username, password, address } = req.body

  const { status, data } = await callService(USER_SERVICE_URL, "/internal/users/check-available", {
    method: "POST",
    body: { username, email, phone },
    safeToRetry: true // only checks, changes nothing
  })
  if (status !== 200) return res.status(status).json(data)
  if (data.message !== "available") return res.json(data) // userexists, emailexists or phoneexists

  const code = newCode()
  await PendingUser.create({ email, phone, username, password, address, verificationCode: code })
  if (email) sendCode(email, code)

  res.json({ message: "Verification code sent" })
})

// Finds the waiting sign-up/reset for this code. String() stops someone sending an object instead of a code
const findPending = ({ emailOrPhone, code } = {}) => PendingUser.findOne({
  $or: [{ email: String(emailOrPhone) }, { phone: String(emailOrPhone) }],
  verificationCode: String(code)
})

app.post("/verify-code", async (req, res) => {
  const pending = await findPending(req.body)
  if (!pending?.password) return res.json({ message: "Invalid or expired code" })

  // Not retried: the first try may have created the user even if its answer got lost
  const { status, data } = await callService(USER_SERVICE_URL, "/internal/users", {
    method: "POST",
    body: {
      username: pending.username, password: pending.password,
      email: pending.email, phone: pending.phone, address: pending.address
    }
  })
  if (status !== 200 || data.message !== "Success") return res.status(status).json(data)

  await PendingUser.deleteOne({ _id: pending._id })
  res.json({ message: "Signup complete" })
})


// ---------- FORGOT PASSWORD ----------

app.post("/forgot-password", async (req, res) => {
  const { email } = req.body

  const { status, data } = await callService(USER_SERVICE_URL, "/internal/users/check-available", {
    method: "POST",
    body: { email },
    safeToRetry: true // only checks, changes nothing
  })
  if (status !== 200) return res.status(status).json(data)
  if (data.message !== "emailexists") return res.json({ message: 'noemailexists' })

  const code = newCode()
  await PendingUser.create({ email, verificationCode: code })
  sendCode(email, code)

  res.json({ message: "Verification code sent" })
})

app.post("/verify-code-fgp", async (req, res) => {
  const pending = await findPending(req.body)
  if (!pending) return res.json({ message: "Invalid or expired code" })

  const token = jwt.sign({ email: pending.email }, JWT_SECRET, { expiresIn: "10m" })
  res.cookie("resettoken", token, { ...cookieOptions, maxAge: 10 * 60 * 1000 }) // 10 minutes, like the token

  await PendingUser.deleteMany({ email: pending.email })
  res.json({ message: "verified" })
})

app.get("/fgp-mail", (req, res) => {
  const decoded = readToken(req, res, "resettoken")
  if (decoded) res.json({ message: "verified", email: decoded.email })
})

app.post("/change-password", async (req, res) => {
  // The email comes from the reset cookie, not from the request.
  // Otherwise anyone could change anyone's password just by sending their email.
  const decoded = readToken(req, res, "resettoken")
  if (!decoded) return

  const { status, data } = await callService(USER_SERVICE_URL, "/internal/users/password", {
    method: "PUT",
    body: { email: decoded.email, password: req.body?.password }
  })
  if (status !== 200) return res.status(status).json(data)

  res.clearCookie('resettoken', cookieOptions)
  res.status(200).json({ message: "Password has been changed successfully." })
})


app.use((err, req, res, next) => {
  if (!err.status) console.error(err)
  res.status(err.status ?? 500).json({ error: err.status ? err.message : "Internal server error" })
})

app.listen(3001, () => console.log("auth-service listening on port 3001"))
