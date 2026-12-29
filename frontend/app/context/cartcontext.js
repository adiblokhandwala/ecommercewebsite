"use client"
import { useContext, createContext, useState } from "react";

import React from 'react'
import { useLogin } from "./logincontext";

const cartContext = createContext(null)

export const CartProvider = ({ children }) => {

    const [cart, setCart] = useState([])
    const [total, setTotal] = useState(0)
    const { userid } = useLogin()

    const clearCart = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cart/clear`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userid })
        });

        const data = await res.json();
        console.log("trying to clear cart for", userid, data);

        if (res.ok) {
            // Clear frontend cart
            setCart([]);
            // setCartdetails([]);
            setTotal(0);
        }
    };



    return (
        <cartContext.Provider value={{ cart, setCart, total, setTotal, clearCart }}>
            {children}
        </cartContext.Provider>
    )
}


export function useCart() {
    return useContext(cartContext)
}
