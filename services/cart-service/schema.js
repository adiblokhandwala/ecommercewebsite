import mongoose from "mongoose";

const CartSchema = new mongoose.Schema({
    userid: String,
    cartitems: [{
        productid: String,
        quantity: Number
    }]
})

export const Cart = mongoose.model("Cart", CartSchema)
