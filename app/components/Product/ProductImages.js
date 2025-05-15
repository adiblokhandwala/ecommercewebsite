import React from 'react'

const ProductImages = ({src}) => {
  return (
    <>
    <img src={src} alt="" className='h-[60vh] w-[40vw] mt-1 ml-6 object-cover rounded-2xl' />
    </>
  )
}

export default ProductImages
