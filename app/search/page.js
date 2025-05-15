"use client"
import React from 'react'
import { useState,useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '../components/Navbar'
import Searchbar from '../components/Searchbar'
import Link from 'next/link'
import Product from '../components/Product'

const page = () => {

    const searchParams = useSearchParams()
    const searchquery = searchParams.get("query")
    
    
    const [products, setProducts] = useState([]);

    const fetchData = async () => {
          
            let res = await fetch(`http://localhost:3000/search?query=${encodeURIComponent(searchquery)}`)
            res = await res.json()
            setProducts(res)
        }
    
        useEffect(() => {
          
        fetchData()
          
        }, [searchquery])
    

  return (
    <div>
      <Navbar/>
      <Searchbar/>
      <div className='font-bold text-2xl mt-4 px-5' >Showing Search results for {searchquery} </div>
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
