"use client"
import React from 'react'
import Navbar from '@/app/components/Navbar'
import Searchbar from '@/app/components/Searchbar'
import Product from '@/app/components/Product'
import { useState,useEffect } from 'react'
import Link from 'next/link'


const page =  ({params}) => {

      const [products, setProducts] = useState([]);

    const {name} =  params;
   
    

    const fetchData = async () => {
      
        let res = await fetch(`http://localhost:3000/data/category/${name}`)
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
      <div className='font-bold text-2xl mt-4 px-5' >Showing Search results for {name} </div>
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
