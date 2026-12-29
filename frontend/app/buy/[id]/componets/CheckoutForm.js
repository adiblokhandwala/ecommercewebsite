'use client';

import { useStripe, useElements } from '@stripe/react-stripe-js';
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement
} from '@stripe/react-stripe-js';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/context/cartcontext';
import { postJSON } from '@/app/lib/postJSON';

// items: what to buy with "Buy Now". Leave it out to pay for the saved cart.
// ready: false until the total is known, so nobody can pay an unknown amount.
export default function CheckoutForm({ items, ready }) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const { setCart, setTotal } = useCart()

  // Remembered between clicks, so trying again never starts a second payment
  const clientSecret = useRef(null)
  const paidIntentId = useRef(null)
  // Blocks a fast double click. A ref changes instantly; state only changes on the next redraw
  const busy = useRef(false)

  const router = useRouter();


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements || !ready || busy.current) return;

    busy.current = true
    setProcessing(true)
    setMessage('')

    try {
      if (!paidIntentId.current) {

        // 1. Ask our backend to create a PaymentIntent (the backend decides the amount)
        if (!clientSecret.current) {
          const res = await postJSON('/create-payment-intent', { items })
          clientSecret.current = res.clientSecret
        }

        // 2. Stripe charges the card. Card details go straight to Stripe, never to our backend
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret.current, {
          payment_method: {
            card: elements.getElement(CardNumberElement),
          },
        });

        if (error) throw new Error(error.message)
        if (paymentIntent.status !== 'succeeded') throw new Error('Payment was not completed. Please try again.')
        paidIntentId.current = paymentIntent.id
      }

      // 3. Backend checks the payment with Stripe and marks the order as paid
      const res = await postJSON('/addorder', { paymentIntentId: paidIntentId.current })

      setMessage('Payment successful!');
      if (!items) { // the backend has emptied the saved cart, so empty the one on screen too
        setCart([])
        setTotal(0)
      }
      router.replace(`/payment-success/?orderid=${res.order_id}`)
    } catch (err) {
      setMessage(paidIntentId.current
        ? 'Your payment went through, but we could not confirm the order. Press the button again. You will not be charged twice.'
        : err.message)
      busy.current = false
      setProcessing(false)
    }
  };

  return (
    <div className='border border-[#ccc] w-[500px] container mx-auto mt-20 p-10'>

      <form onSubmit={handleSubmit} className='p-3  font-sans space-y-2 font-bold text-blue-800' style={{ maxWidth: 400, margin: 'auto' }}>
        <label>Card Number</label>
        <div className='border border-[#ccc] rounded-md px-1 py-2' >
          <CardNumberElement />
        </div>

        <label>Expiration Date</label>
        <div className='border border-[#ccc] rounded-md px-1 py-2'>
          <CardExpiryElement />
        </div>

        <label>CVC</label>
        <div className='border border-[#ccc] rounded-md px-1 py-2'>
          <CardCvcElement />
        </div>

        <button type="submit" disabled={!stripe || !ready || processing} className='bg-blue-500 text-white w-full  h-[40px] cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed' style={{ marginTop: 20 }}>
          {processing ? 'Processing...' : 'Pay'}
        </button>

        {message && <p className='text-center'>{message}</p>}
      </form>
    </div>
  );
}
