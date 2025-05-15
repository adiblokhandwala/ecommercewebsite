"use client"
import React from 'react'

import Navbar from '../../components/Navbar'
import Searchbar from '../../components/Searchbar'
import Product from '../../components/Product'
import { useState,useEffect } from 'react'
import Link from 'next/link'


const page = () => {

      const [products, setProducts] = useState([]);


    const fetchData = async () => {
      
        let res = await fetch("http://localhost:3000/data/category/shirts")
        res = await res.json()
        setProducts(res)
    }

    useEffect(() => {
      
    fetchData()
      
    }, [])
    

  return (
    <div>
      <Navbar/>
      <Searchbar/>
      <div className='font-bold text-2xl mt-4 px-5' >Showing Search results for Watches </div>
        <div className="flex py-5  flex-wrap">
            {products.map((product)=>
              <Link href={`/products/${product._id}`}>
            <Product key={product._id} src = {product.image} title={product.name} price={product.price} />
              </Link>
          )}
        </div>
      
    </div>
  )
}

export default page
