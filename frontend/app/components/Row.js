"use client"
import React from 'react'
import Product from './Product'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
const Row = ({ title, category }) => {


  const [products, setProducts] = useState([]);
  const containerref = useRef(null)


  const scrollRight = () => {
    if (containerref.current) {
      containerref.current.scrollBy(
        {
          left: 200,
          behavior: "smooth"
        }
      )
    }
  }

  const scrollLeft = () => {
    if (containerref.current) {
      containerref.current.scrollBy(
        {
          left: -200,
          behavior: "smooth"
        }
      )
    }
  }

  const fetchData = async () => {

    let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/data/category/${category}`)
    res = await res.json()
    setProducts(res)
  }

  useEffect(() => {

    fetchData()

  }, [])


  return (
    <div >
      <div className="flex py-10 flex-col ">
        <div className="sec-title font-bold font-mono  md:p-5 relative flex justify-between items-center ">
          <img onClick={scrollLeft} src="images/left-arrow.png" alt="" className='w-5 md:w-10 inline cursor-pointer hover:w-12 ' />
          <span className='text-sm md:text-3xl'>{title}</span>
          <img onClick={scrollRight} src="images/right-arrow.png" alt="" className='w-5 md:w-10 inline cursor-pointer hover:w-12' />
        </div>
        <div ref={containerref} className="flex py-5 overflow-auto scrollbar-hide">

          {products.map((product) =>
            <Link key={product._id} href={`/products/${product._id}`}>
              <Product src={product.image} title={product.name} price={product.price} />
            </Link>
          )}




        </div>
      </div>
    </div>
  )
}

export default Row
