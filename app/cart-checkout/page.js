"use client"
import React from 'react'
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import dotenv from "dotenv"
import { useEffect,useState } from 'react';

import CheckoutForm from '../buy/[id]/componets/CheckoutForm';
import { useCart } from '../context/cartcontext';
dotenv.config()

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);


const page =  ({params}) => {

    const [product, setproduct] = useState({}) //
    const {total } = useCart()
     

    // let getProduct = async (id) => {
    //     let res = await fetch(`http://localhost:3000/data/${id}`,{
    //         cache:"no-store"
    //     })
    //     res = await res.json()
    //     return res
    // }

    // let firstfun = async() => {
    //   const {id} = await params;
    //     const product = await getProduct(id)
    //     setproduct(product)
    // }
    

    
    // useEffect(  () => {
        
    // firstfun()
      
    // }, [])
    
    

  return (
    <Elements stripe={stripePromise}>
        <div className='font-bold text-3xl  text-center mt-5 '>Checkout: Total ${total}</div>
      <CheckoutForm price={total} />
    </Elements>
  )
}

export default page
