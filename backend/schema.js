import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
    {
        name:{type:String, required:true},
        price: {type:Number, required:true},
        companyname:{type:String, required: true},
        category:{type:String, required:true},
        image: {data:{type:Buffer,
            required:true
        },
            contentType:{
                type:String,
                required:true
            }  
        }

    }
)

ProductSchema.index({ name: "text", category: "text" , companyname: "text"});


const Product = mongoose.model("Product",ProductSchema)

export default Product;


const UserSchema = new mongoose.Schema({
    username: String,
    password: String,
    email: String,
    phone: String,
    address: String
})

export const User  = mongoose.model("User",UserSchema)


const CartSchema = new mongoose.Schema({
    userid: String,
    cartitems : [{
        productid: String,
        quantity: Number
    }]
})


export const Cart = mongoose.model("Cart",CartSchema)


const OrderSchema = new mongoose.Schema({
    userid: String,
    cartitems: [{
        productid:String,
        quantity: Number
    }],
    amount: Number,
    status: String,
    email:String,
    phone:String,
    address:String

})
export const Order = mongoose.model("Orders",OrderSchema)



const PendingUserSchema = new mongoose.Schema({
  email: String,
  phone: String,
  username: String,
  address:String,
  password: String,
  verificationCode: String,
  createdAt: { type: Date, default: Date.now, expires: 300 } // auto delete after 5 mins
});

export const PendingUser = mongoose.model("PendingUser", PendingUserSchema);