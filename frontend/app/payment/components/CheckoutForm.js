'use client';

import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement
} from '@stripe/react-stripe-js';
import { useState } from 'react';

export default function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState('');

  const cardStyle = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        fontFamily: 'Arial, sans-serif',
        '::placeholder': {
          color: '#aab7c4',
        },
        padding: '10px 12px',
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    // Get card details
    const cardNumberElement = elements.getElement(CardNumberElement);

    // Call your backend to create a PaymentIntent
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/create-payment-intent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 5000 }), // $50.00
    });

    const { clientSecret } = await res.json();

    // Confirm the payment on the frontend
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardNumberElement,
      },
    });

    if (error) {
      setMessage(error.message);
    } else if (paymentIntent.status === 'succeeded') {
      setMessage('Payment successful!');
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

        <button type="submit" disabled={!stripe} className='bg-blue-500 text-white w-full  h-[40px] cursor-pointer' style={{ marginTop: 20 }}>
          Pay
        </button>

        {message && <p className='text-center'>{message}</p>}
      </form>
    </div>
  );
}
