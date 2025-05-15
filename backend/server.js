import express from "express"
import Product from "./schema.js"
import mongoose from "mongoose"
import multer from "multer"
import fs from "fs"
import cors from "cors"
import { error } from "console"
import Stripe from "stripe"
import dotenv from 'dotenv'
dotenv.config()

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express()
const port = 3000


await mongoose.connect("mongodb://localhost:27017/prod_test",{family:4})
app.use(cors())
const upload = multer({dest:'uploads/'})
app.use(express.json())


// console.log( Product.find({ $text: { $search: "watch" } }))


app.get('/', (req, res) => {
  res.send('Hello World!')
})


app.post('/upload',upload.single('image') ,async(req, res) => {
 
  try{

    const {name, price, company, category} = req.body;
    const img = fs.readFileSync(req.file.path);
    const product = new Product({
      name,
      price,companyname:company,category,
      image:{
        data:img,
        contentType: req.file.mimetype
      }
    });
    await product.save()
    res.status(201).send("Image and data uploaded")
  }
  catch(err){
    res.status(500).send(err)
  }
  
})

app.get("/data", async(req,res) => {
  try{
    const products = await Product.find(); // fetch all the products from the database

    //formatting the response to include the base64 image
    const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
  }catch(err){
    console.log(err)
    res.status(500).json({message:"Error fetching the products",error})
  }

}
)


app.get("/data/:id", async(req,res)=>{
  try{
    const product = await Product.findById(req.params.id);
    
    if(!product) return res.status(404).send("Product Not Found");

    const imagebase64 = `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`

    res.json({
      _id: product._id,
      name: product.name,
      price: product.price,
      companyname: product.companyname,
      category: product.category,
      image: imagebase64
    })

  }catch(err){
    res.status(500).send('Error Fetching the product')
  }
})


app.get("/data/category/:cname", async (req,res) =>{
  try{
    const products = await Product.find({category:`${req.params.cname}`}); // fetch all the products from the database

    //formatting the response to include the base64 image
    const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
  }catch(err){
    console.log(err)
    res.status(500).json({message:"Error fetching the products",error})
  }
})



app.get("/search", async(req,res) => {
  const query = req.query.query;
  // const products = await Product.find(
  //   {name: {$regex: query , $options: 'i'}}
  // );

  const products = await Product.find({ $text: { $search: query } },{score:{$meta:"textScore"}}).sort({score:{$meta:"textScore"}});

  const formattedProducts = products.map((product) => ({
      _id : product._id,
      name: product.name,
      price: product.price,
      company: product.companyname,
      category: product.category,
      image: `data:${product.image.contentType};base64,${product.image.data.toString('base64')}`
    }))
    res.json(formattedProducts);
})


app.post("/api/create-payment-intent", async(req,res)=>{
  try{
    const {amount} = req.body;
    
    
    console.log('Received amount:', amount, typeof amount);
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      payment_method_types: ['card']
    })

    res.json({clientSecret:paymentIntent.client_secret})
  }
  catch(e){
    // console.log(e)
      res.status(500).json({error:error.message})
  }
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

