import React from 'react'

const ProductTitle = ({title}) => {
  return (
    <div className='flex gap-2 ml-10 mt-5 max-w-screen'>
    <span className='text-gray-400 font-bold '>Home /</span>
    <span className='text-gray-400 font-bold '>Product /</span>
    
    <span className='font-bold'>{title}</span>
    </div>
  )
}

export default ProductTitle
