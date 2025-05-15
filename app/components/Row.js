"use client"
import React from 'react'
import Product from './Product'
import { useState,useEffect } from 'react'
import Link from 'next/link'
const Row = ({title,category}) => {


  const [products, setProducts] = useState([]);

    const fetchData = async () => {
      
        let res = await fetch(`http://localhost:3000/data/category/${category}`)
        res = await res.json()
        setProducts(res)
    }

    useEffect(() => {
      
    fetchData()
      
    }, [])
    

  return (
    <div >
      <div className="flex py-10 flex-col">
        <div className="sec-title font-bold font-mono text-3xl p-5 relative flex justify-between ">
          <span>{title}</span>
          <img src="images/right-arrow.png" alt="" className='w-10 inline' />
          </div>
        <div className="flex py-5 overflow-auto scrollbar-hide">

          {products.map((product)=>
              <Link key={product._id} href={`/products/${product._id}`}>
            <Product  src = {product.image} title={product.name} price={product.price} />
              </Link>
          )}


            
            
          </div>
        </div>
    </div>
  )
}

export default Row
