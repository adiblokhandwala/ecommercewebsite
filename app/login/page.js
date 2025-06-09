"use client"
import React from 'react'
import { useState } from 'react'

import { useRouter } from 'next/navigation'
import { useLogin } from '../context/logincontext'
import Link from 'next/link'


const page = () => {

    const [username, setusername] = useState("")
    const [password, setPassword] = useState("")
    const [message, setmessage] = useState("")
    const [welcome, setWelcome] = useState("")
    const {login,setLogin,user,setUser} = useLogin()
    const router = useRouter()

    

    const handleSubmit = async (e) => {
      e.preventDefault()
        let res = await fetch("http://localhost:3000/login", {method:"POST",
            headers: {"Content-Type": "application/json"},
            credentials:"include"
            , body:JSON.stringify({username:username,password:password})
        })
        
        res = await res.json()
        if(res.message === "Logged in successfully"){
          setmessage(res.toString())
            let resjson = await fetch("http://localhost:3000/dashboard", {method:"GET",credentials:"include"})
            resjson = await resjson.json()
            console.log(resjson)
            setWelcome(`Welcome User: ${resjson.username}`)
            setLogin(true)
            setUser(resjson.username)
        setTimeout(() => {
            router.push("/")

        }, 1000);
        }
        setmessage(res)
        
        
        
    }

   
    
    

  return (
    <>
    <Link href={"/"} className='text-4xl text-blue-500 underline ' >Home Page</Link>
    <div className='flex flex-col w-1/2 border mt-[200px] ml-[400px] p-5 border-gray-400'>
      <label  htmlFor="username">Username: </label>
      <input  onChange={(e)=>setusername(e.target.value)} className='bg-gray-200 px-2 py-1'  type="text" name='username' id='email' />
      <label htmlFor="email">Password: </label>
      <input onChange={(e)=>setPassword(e.target.value)} className='bg-gray-200 px-2 py-1' type="text" name='email' id='email' />
      <button onClick={(e)=>handleSubmit(e)}  className='border mt-4 cursor-pointer px-2 py-1 bg-blue-400 hover:bg-blue-600 text-white font-bold'>Submit</button>
      <Link className='border mt-4 cursor-pointer px-2 py-1 bg-blue-400 hover:bg-blue-600 text-white font-bold text-center' href={"/register"}><button  > New user? sign up instead</button></Link>
      {message && <p>{message.message}</p> }
      {welcome && <p>{welcome}</p> }
    </div>
    </>
  )
}

export default page
