import React from 'react'

const Product = ({src,title,price}) => {
  return (
    <div>
      <div className="product relative ml-5 md:ml-14 mt-10 w-[125px] h-[210px] md:w-[250px] md:h-[360px] border-[1px] rounded-4xl border-gray-400 font-sans cursor-pointer hover:bg-gray-200 hover:text-black">
              <img src={src} className="w-[125px] h-[125px] md:w-[250px] md:h-[250px] rounded-t-4xl  object-cover" alt="" />
              <div className="desc ">
                <div className="font-bold text-xs md:text-base p-2 ">{title}</div>
                <div className="font-bold text-sm md:text-xl  absolute right-[10px] bottom-[5px] ">${price}</div>
              </div>
            </div>
    </div>
  )
}

export default Product
