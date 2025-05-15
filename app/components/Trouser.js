
import React from 'react'
import Product from './Product'



const Trouser = ({title}) => {



    


  return (
    <div>
      <div className="flex py-10 flex-col">
         <div className="sec-title font-bold font-mono text-3xl p-5 relative flex justify-between ">
          <span>{title}</span>
          <img src="images/right-arrow.png" alt="" className='w-10 inline' />
          </div>
        <div className="flex py-5 overflow-auto scrollbar-hide">


            

            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            <Product src={"images/Pantalon-Old-Money-Blanc-Old-Money-30.webp"} />
            
          </div>
        </div>
    </div>
  )
}

export default Trouser

