"use client"
import React from 'react'
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import CheckoutForm from './componets/CheckoutForm';
import { postJSON } from '@/app/lib/postJSON';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);


const page = ({ params, searchParams }) => {

  const [items, setItems] = useState(null)
  const [total, setTotal] = useState(null)
  const [error, setError] = useState('')

  let firstfun = async () => {
    try {
      const { id } = await params;
      const { quantity } = await searchParams; // from /buy/<id>?quantity=2
      const items = [{ productid: id, quantity: Number(quantity) || 1 }]
      const res = await postJSON('/checkout-total', { items })
      setItems(items)
      setTotal(res.total)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {

    firstfun()

  }, [])



  return (
    <Elements stripe={stripePromise}>
      <div className='font-bold text-3xl  text-center mt-5 '>Checkout: Total {total === null ? '...' : `$${total}`}</div>
      {error && <p className='text-center text-red-600 mt-3'>{error}</p>}
      <CheckoutForm items={items} ready={total !== null} />
    </Elements>
  )
}

export default page
