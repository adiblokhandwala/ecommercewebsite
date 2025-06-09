"use client"
import { useContext, createContext,useState } from "react";

import React from 'react'

const loginContext = createContext(false)

export const LoginProvider = ({children}) => {

const [login, setLogin] = useState(false)
const [user, setUser] = useState(" ")
const [userid,setUserid] = useState(" ")
const [email, setEmail] = useState(" ")
const [phone, setPhone] = useState(" ")
const [address, setAddress] = useState(" ")

  return (
    <loginContext.Provider value={{login,setLogin,user,setUser,userid, setUserid,email,setEmail,phone,setPhone,address,setAddress}}>
        {children}
    </loginContext.Provider>
  )
}


export function useLogin(){
    return useContext(loginContext)
}
