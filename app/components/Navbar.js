import React from 'react'
import Link from 'next/link'

const Navbar = () => {
  return (
    <div>
      <div className="flex bg-gray-50">
        <div className="logo w-1/2 p-4 font-bold text-xl"><Link href={"/"}>Ecomm</Link></div>
        <div className="ml-[50%] p-4 mr-5 text-sm text-gray-500  navs flex w-1/2 gap-8 ">
        <ul><li><a href="">Home</a></li></ul>
        <ul><li><a href="">About</a></li></ul>
        <ul><li><a href="">Contact</a></li></ul>
        <ul><li><a href="">Login/Signup</a></li></ul>
      </div>
        </div>
    </div>
  )
}

export default Navbar
