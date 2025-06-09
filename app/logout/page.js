"use client"
import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'


const page = () => {

    const router = useRouter()

    useEffect(() => {
      
        setTimeout(() => {
            router.push("/")
        }, 2000);
      
    }, [])
    

  return (
    <div>
      <div className='text-3xl text-center'>You are succesfully logged out</div>
      <div>You will be re-directed shortly to Home page automatically</div>
      <div><Link href={"/"} className='underline text-blue-500'>Click here to go back to the home page</Link></div>
    </div>
  )
}

export default page
