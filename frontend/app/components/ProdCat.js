import React from 'react'

const ProdCat = ({src,iname}) => {
  return (
    
      <div className="category  flex flex-col gap-1 p-2 font-mono cursor-pointer">
                <img src={src} alt="" className="h-10 w-10 md:h-30 md:w-30 rounded-full object-cover" />
                <span className="text-center mt-2">{iname}</span>
              </div>
  )
}

export default ProdCat
