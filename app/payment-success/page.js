"use client"
import React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const page = () => {

  const searchparams = useSearchParams()
  const orderid = searchparams.get("orderid")

  return (
    <div className='font-bold text-xl text-center'>
      Thank you for your order
      <div className='underline text-blue-600'><Link href={'/'}>You can click here to go back to the home page</Link></div>
      <div>Yoour order id is: {orderid}</div>
    </div>
  )
}

export default page
