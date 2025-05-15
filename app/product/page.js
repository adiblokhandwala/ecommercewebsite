import React from 'react'
import Navbar from '../components/Navbar'
import Searchbar from '../components/Searchbar'
import ProductTitle from '../components/Product/ProductTitle'
import ProductImages from '../components/Product/ProductImages'
import SellerDesc from '../components/Product/SellerDesc'
import ProductDesc from '../components/Product/ProductDesc'

const page = () => {
  return (
    <div>
      <Navbar/>
      <Searchbar/>
      <ProductTitle />
      <div className="content flex">

      <div className="flex flex-col  w-[45vw]">
      <ProductImages />
        <SellerDesc/>
      </div>

<div className='w-[55vw]'>
    <ProductDesc />
</div>

      </div>
    </div>
  )
}

export default page
