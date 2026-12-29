"use client"
import React from 'react'
import { useLogin } from '@/app/context/logincontext'
import { useRouter } from 'next/navigation'

const Profile = () => {

  const { login, setLogin, user, setUser } = useLogin()
  const router = useRouter()

  const handleLogout = async () => {
    let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`, { credentials: "include" })
    res = await res.json()

    if (res.message === "Logged out") {
      setLogin(false)
      router.push("/logout")
    }


  }


  return (
    <div className='space-x-2 flex items-center '>
      <span className='font-extrabold'>{user}</span>
      <button onClick={handleLogout} className='bg-red-500 text-white px-2 py-1  rounded-lg cursor-pointer'>Logout</button>
    </div>
  )
}

export default Profile
