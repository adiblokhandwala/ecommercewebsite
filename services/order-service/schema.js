import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
    userid: String,
    cartitems: [{
        productid: String,
        quantity: Number
    }],
    amount: Number,
    status: String, // awaiting_payment -> paid
    email: String,
    phone: String,
    address: String
})

export const Order = mongoose.model("Orders", OrderSchema)
