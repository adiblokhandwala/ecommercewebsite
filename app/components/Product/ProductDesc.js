import React from 'react'

const ProductDesc = ({title,price}) => {
  return (
    <div className='flex flex-col'>
      <div className="title text-5xl px-10 font-serif "> {title}</div>

      <div className="stats flex gap-10 mt-3 px-10 font-bold text-lg justify-around items-center">
        <span className='font-normal text-gray-500' >10k+ Sold</span>
        <div className='flex items-center '>
        <span className='text-2xl'>4.8</span><img src="\images\Product\star.webp" className='w-8 inline p-1 ' alt="" />
        </div>
        <span>99 reviews</span>
        </div>
        
        <div className="price px-10 mt-5 flex flex-col  ">
            <span className="text-7xl font-extrabold">${price}</span>
            <div className="flex mt-1">
                <span className='text-red-600 line-through'>$1000</span>
                <span className='text-green-800 ml-4'>50% off</span>
            </div>
        </div>

        <div className="buttons flex flex-col p-10 items-center">
            <button className='mt-5 mb-5 w-[80%] border bg-black text-white p-3 rounded-3xl text-lg font-bold cursor-pointer hover:bg-gray-900 hover:scale-x-105 hover:opacity-90'>Buy Now</button>
            <button className='w-[80%] border p-3 rounded-3xl text-lg font-bold cursor-pointer'>Add to Cart</button>
            
        </div>

    </div>
  )
}

export default ProductDesc
