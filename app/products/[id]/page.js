import React from 'react'
import Navbar from '@/app/components/Navbar';
import Searchbar from '@/app/components/Searchbar';
import ProductTitle from '@/app/components/Product/ProductTitle';
import ProductImages from '@/app/components/Product/ProductImages';
import SellerDesc from '@/app/components/Product/SellerDesc';
import ProductDesc from '@/app/components/Product/ProductDesc';

const page = async ({params}) => {

    let getProduct = async (id) => {
        let res = await fetch(`http://localhost:3000/data/${id}`,{
            cache:"no-store"
        })
        res = await res.json()
        return res
    }

    const {id} = await params;
    const product = await getProduct(id)

  return (
    <div>
       <Navbar/>
      <Searchbar/>
      <ProductTitle title={product.name} />
      <div className="content flex">

      <div className="flex flex-col  w-[45vw]">
      <ProductImages src={product.image}  />
        <SellerDesc companyname={product.companyname} />
      </div>

<div className='w-[55vw]'>
    <ProductDesc product_id ={product._id}  title={product.name} price={product.price} />
</div>

      </div>
    </div>
  )
}

export default page
