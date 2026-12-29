"use client"
import React from 'react'
import Link from 'next/link'
import { useLogin } from '../context/logincontext'
import { useEffect,useState } from 'react'
import { useCart } from '../context/cartcontext'
import Profile from './User/Profile'

const Navbar = () => {

  const { login, setLogin, user, setUser, userid, setUserid, email, setEmail, phone, setPhone, address, setAddress } = useLogin()
  const { cart, setCart } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  const isloggedin = async () => {
    let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/isloggedin`, { credentials: "include" })
    res = await res.text()
    if (res.toString() === "true") {
      setLogin(true)
      let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard`, { method: "GET", credentials: "include" })
      res = await res.json()
      console.log("userid in isloggedin is : ", res.userId)
      console.log("user details::: ", res)
      setUser(res.username)
      setUserid(res.userId)
      setAddress(res.address)
      setEmail(res.email)
      setPhone(res.phone)


    }

  }


  const loadCart = async () => {

    console.log("userid for loadCart: ", userid)
    let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/getcart`, { method: "POST", headers: { "Content-Type": "application/json" }, "body": JSON.stringify({ userid: userid }) })
    res = await res.json()
    console.log(res.cartitems)
    if (res.cartitems) {
      setCart(res.cartitems)
    }


  }



  useEffect(() => {

    const setup = async () => {
      await isloggedin()
    }

    setup()


  }, [])


  useEffect(() => {

    if (login && userid) {
      loadCart(); // runs only when both are set
    }


  }, [login, userid])


  return (
    <div>

      <div className="flex flex-col  md:flex-row bg-gray-50 justify-between">
        <div className='flex justify-center items-center relative'>
        <button onClick={()=>{setMenuOpen(!menuOpen)}} className='md:hidden absolute left-5 border bg-gray-400 px-2 py-1 rounded-xl font-mono font-bold ' >Menu</button>
        <div className="logo text-center p-4 font-bold text-xl text-black"><Link href={"/"}>EternaStyle</Link></div>
        </div>
        <div  className={`${menuOpen ? "block" : "hidden"} md:flex md:p-4 md:mr-5 text-sm text-gray-500  navs flex flex-col md:flex-row gap-5 items-center`}>
          <li className='list-none '><Link href={"/"} >Home</Link></li>
          <li className='list-none '><Link href={"/about"}>About Us</Link></li>
          <li className='list-none'><Link href={"/contact"}>Contact Us</Link></li>
          <li className='list-none'>{login ? <Profile /> : <Link href={"/login2"}>login/signup</Link>}</li>
          <li className='list-none'>{login && <Link href={`/cart/${userid}`}> <p className='cursor-pointer'>Your Cart</p> </Link>}</li>



        </div>
      </div>
    </div>
  )
}

export default Navbar
