import React from 'react'

const ProductImages = ({src}) => {
  return (
    <>
    <img src={src} alt="" className=' p-5 md:h-[60vh] md:w-[40vw] md:mt-1 md:ml-6 object-cover rounded-2xl' />
    </>
  )
}

export default ProductImages
