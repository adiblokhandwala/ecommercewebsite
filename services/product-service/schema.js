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
