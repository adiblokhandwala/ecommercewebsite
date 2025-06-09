"use client"
import React from 'react'
import { useState } from 'react'
import Link from 'next/link'

const page = () => {

    const [username, setusername] = useState("")
    const [password, setPassword] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [address, setAddress] = useState("")
    const [message, setmessage] = useState(" ")
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e) => {
      e.preventDefault()
        let res = await fetch("http://localhost:3000/register", {method:"POST",
            headers: {"Content-Type": "application/json"}
            , body:JSON.stringify({username:username,password:password,email:email,phone:phone,address:address})
        })
        console.log(JSON.stringify({username:username,password:password}))
        res = await res.json()
        setmessage(res)
        if(res.Status === "Success"){
          setSuccess(true)
        }
        
        
    }

   
    
    

  return (
    <>
    <Link href={"/"} className='text-4xl text-blue-500 underline ' >Home Page</Link>
    <div className='flex flex-col w-1/2 border mt-[200px] ml-[400px] p-5 border-gray-400'>
      <label  htmlFor="username">Username: </label>
      <input  onChange={(e)=>setusername(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='username' id='email' />
      <label htmlFor="email">Password: </label>
      <input onChange={(e)=>setPassword(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='email' id='email' />
      <label htmlFor="email">Email: </label>
      <input onChange={(e)=>setEmail(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='email' id='email' />
      <label htmlFor="email">Phone: </label>
      <input onChange={(e)=>setPhone(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='email' id='email' />
      <label htmlFor="email">Address: </label>
      <input onChange={(e)=>setAddress(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='email' id='email' />
      <button onClick={(e)=>handleSubmit(e)} className='border bg-blue-400 px-2 py-1 mt-4 hover:bg-blue-600 cursor-pointer text-white font-bold'>Submit</button>
      {message && <p>{message.Status}</p> }
      {success && <p><Link href={"/login"} className='underline text-blue-600'>Click here to login</Link></p> }
    </div>
    </>
  )
}

export default page
