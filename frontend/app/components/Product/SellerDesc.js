import React from 'react'

const SellerDesc = ({companyname}) => {
  return (
    <div className=' p-4 mt-7'>
      <div className="upper flex">
        <img src='\images\Product\profile.png'  alt="" className='w-[14%]' />
        <div className="flex flex-col justify-center ml-5"><span className='font-bold font-sans text-xl'>{companyname} ✅</span>
        <span className='text-sm text-blue-700 cursor-pointer'>Click here to visit Seller's website</span></div>
        
      </div>
      <div className="lower">

      </div>
    </div>
  )
}

export default SellerDesc
