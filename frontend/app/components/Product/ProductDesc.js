"use client"
import React from 'react'
import Link from 'next/link'
import { useLogin } from '@/app/context/logincontext'
import { useCart } from '@/app/context/cartcontext'
import { useState } from 'react'



const ProductDesc = ({title,price,product_id}) => {

  const {login,setLogin,userid,setUserid} = useLogin()
  const {cart,setCart} = useCart()
  const [quantity, setQuantity] = useState(1)

  const handleadd = async () => {

    let res = await fetch(`${
process.env.NEXT_PUBLIC_BACKEND_URL}/api/cart/add`,{method:"POST",headers:{"Content-Type":"application/json"}, body: JSON.stringify({userid,item:product_id,quantity})})
    res = await res.json()
    console.log(res)

    // Reload the cart from the database, so the screen always matches what will be charged
    let saved = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/getcart`,{method:"POST",headers:{"Content-Type":"application/json"}, body: JSON.stringify({userid})})
    saved = await saved.json()
    if (saved.cartitems) setCart(saved.cartitems)
  }

  const addClick = () => {
    setQuantity(prev=>prev+1)
  }

  const subtractClick = () => {
    if(quantity>1){

      setQuantity(prev=>prev-1)
    }
    
  }
  
  
  

  return (
    <div className='flex flex-col'>
      <div className="title text-4xl  md:text-5xl px-5 md:px-10 font-serif "> {title}</div>

      <div className="stats flex gap-10 mt-3 px-10 font-bold text-lg justify-around items-center">
        <span className='font-normal text-gray-500' >10k+ Sold</span>
        <div className='flex items-center '>
        <span className='text-2xl'>4.8</span><img src="\images\Product\star.webp" className='w-8 inline p-1 ' alt="" />
        </div>
        <span>99 reviews</span>
        </div>
        
        <div className="price text-center md:text-left px-10 mt-5 flex flex-col  ">
            <span className="text-7xl font-extrabold">${price}</span>
            <div className="flex mt-1  md:text-left mx-auto md:m-0  md:mt-1 ">
                <span className='text-red-600 line-through  '>$1000</span>
                <span className='text-green-800 ml-4 '>50% off</span>
            </div>
        </div>

        <div className="buttons flex flex-col px-5 mb-3 md:p-10 items-center ">

          <Link href={login?`/buy/${product_id}?quantity=${quantity}`:`/login`} className='w-[80%]'>
          <div className='mt-5 mb-5  border bg-black text-center text-white p-3 rounded-3xl text-lg font-bold cursor-pointer hover:bg-gray-900 hover:scale-x-105 hover:opacity-90'>
            <button className='cursor-pointer' >Buy Now</button>
          </div>
          </Link>
          <Link href={login?`/cart/${userid}`:`/login`} className='w-[80%] border p-3 rounded-3xl text-lg font-bold cursor-pointer text-center ' >
            <button onClick={handleadd} className='cursor-pointer w-full' >Add to Cart</button>
          </Link>
          <div className='flex gap-6 mt-7 items-center'>
            <button onClick={subtractClick} className='px-4 py-1 bg-black text-white rounded-2xl font-extrabold text-lg hover:bg-gray-800 cursor-pointer'>-</button>
          <div className='font-bold text-lg'>Quantity : {quantity}</div>
            <button onClick={addClick} className='px-4 py-1 bg-black text-white rounded-2xl font-extrabold text-lg hover:bg-gray-800 cursor-pointer'>+</button>
          
          </div>
            
        </div>

    </div>
  )
}

export default ProductDesc
