import mongoose from "mongoose";

const PendingUserSchema = new mongoose.Schema({
  email: String,
  phone: String,
  username: String,
  address: String,
  password: String,
  verificationCode: String,
  createdAt: { type: Date, default: Date.now, expires: 300 } // auto delete after 5 mins
});

export const PendingUser = mongoose.model("PendingUser", PendingUserSchema);
