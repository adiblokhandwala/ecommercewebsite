"use client"
import React from 'react'
import Link from 'next/link'
import { useLogin } from '../context/logincontext'
import { useEffect } from 'react'
import { useCart } from '../context/cartcontext'
import Profile from './User/Profile'

const Navbar = () => {

  const {login, setLogin, user, setUser, userid, setUserid,email,setEmail,phone,setPhone,address,setAddress} = useLogin()
  const {cart,setCart} = useCart()

  const isloggedin = async () =>{
      let res = await fetch("http://localhost:3000/isloggedin",{credentials:"include"})
      res = await res.text()
      if(res.toString() === "true"){
        setLogin(true)
        let res = await fetch("http://localhost:3000/dashboard", {method:"GET",credentials:"include"})
        res = await res.json()
        console.log("userid in isloggedin is : ", res.userId)
        console.log("user details::: ",res)
        setUser(res.username)
        setUserid(res.userId)
        setAddress(res.address)
        setEmail(res.email)
        setPhone(res.phone)
        
        
      }
      
  }


  const loadCart = async () => {

    console.log("userid for loadCart: ",userid)
    let res = await fetch("http://localhost:3000/api/getcart",{method:"POST",headers:{"Content-Type":"application/json"},"body":JSON.stringify({userid:userid})})
    res = await res.json()
    console.log(res.cartitems)
    if(res.cartitems){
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
   
    
  }, [login,userid])
  

  return (
    <div>
      
      <div className="flex bg-gray-50 justify-between">
        <div className="logo  p-4 font-bold text-xl"><Link href={"/"}>EternaStyle</Link></div>
        <div className=" p-4 mr-5 text-sm text-gray-500  navs flex  gap-8 items-center ">
        <ul><li><Link href={"/"} >Home</Link></li></ul>
        <ul><li><Link href={"/about"}>About Us</Link></li></ul>
        <ul><li><Link href={"/contact"}>Contact Us</Link></li></ul>
        <ul><li>{login? <Profile/>: <Link href={"/login"}>login/signup</Link> }</li></ul>
        <ul ><li>{login && <Link href={`/cart/${userid}`}> <p className='cursor-pointer'>Your Cart</p> </Link> }</li></ul>
        
        
        
      </div>
        </div>
    </div>
  )
}

export default Navbar
