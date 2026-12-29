"use client"
import React from 'react'
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';

import CheckoutForm from '../buy/[id]/componets/CheckoutForm';
import { postJSON } from '../lib/postJSON';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);


const page = () => {

  const [total, setTotal] = useState(null)
  const [error, setError] = useState('')

  // Ask the backend for the total instead of using the one in React state:
  // React state is lost on refresh, which made the total $0
  useEffect(() => {

    postJSON('/checkout-total', {})
      .then((res) => setTotal(res.total))
      .catch((err) => setError(err.message))

  }, [])


  return (
    <Elements stripe={stripePromise}>
      <div className='font-bold text-3xl  text-center mt-5 '>Checkout: Total {total === null ? '...' : `$${total}`}</div>
      {error && <p className='text-center text-red-600 mt-3'>{error}</p>}
      <CheckoutForm ready={total !== null} />
    </Elements>
  )
}

export default page
