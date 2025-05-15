import React from 'react'

const Product = ({src,title,price}) => {
  return (
    <div>
      <div className="product relative ml-14 mt-10 w-[250px] h-[360px] border-[1px] rounded-4xl border-gray-400 font-sans cursor-pointer hover:bg-gray-200">
              <img src={src} className="w-[250px] h-[250px] rounded-t-4xl  object-cover" alt="" />
              <div className="desc ">
                <div className="font-bold text-l p-2 ">{title}</div>
                <div className="font-bold text-xl  absolute right-[10px] bottom-[5px] ">${price}</div>
              </div>
            </div>
    </div>
  )
}

export default Product
