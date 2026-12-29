"use client"
import React from 'react'
import { useParams } from 'next/navigation'
import { useCart } from '@/app/context/cartcontext'
import { useLogin } from '@/app/context/logincontext'
import Navbar from '@/app/components/Navbar'
import Product from '@/app/components/Product'
import { useState, useEffect } from 'react'
import Link from 'next/link'



const page = () => {

    const params = useParams()
    const id = params.id
    const { cart, setCart, total, setTotal } = useCart()
    const { login, setLogin, userid, setUserid } = useLogin()
    const [cartdetails, setCartdetails] = useState([])



    let getProduct = async (id) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/data/${id}`, {
            cache: "no-store"
        })
        res = await res.json()
        return res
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

    let additem = async (id) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cart/add`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userid, item: id, quantity: 1 }) })
        res = await res.json()
        console.log(res)

    }

    let subtractitem = async (id) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cart/add`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userid, item: id, quantity: -1 }) })
        res = await res.json()
        console.log(res)

    }




    let handleadditem = async (id) => {
        await additem(id)
        await loadCart()
    }

    let handlesubtractitem = async (id, quantity) => {
        if (quantity > 0) {

            await subtractitem(id)
            await loadCart()
        }
        else {
            //do nothing
        }
    }


    const clearCart = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cart/clear`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userid })
        });

        const data = await res.json();
        console.log(data);

        if (res.ok) {
            // Clear frontend cart
            setCart([]);
            setCartdetails([]);
            setTotal(0);
        }
    };





    useEffect(() => {

        const initializeCart = async () => {

            // setCartdetails([]) using local array , because setState() is async and can result in stale values and misbehave
            const cartitemsarr = [];
            // setTotal(0) same as above comment
            let totalvalue = 0;
            for (const element of cart) {
                console.log("print element ", element)
                // console.log(element.productid)
                const temp = await getProduct(element.productid)
                console.log("temp ", temp)

                temp.quantity = element.quantity
                cartitemsarr.push(temp)
                totalvalue += (temp.price * temp.quantity)

            }
            setCartdetails(cartitemsarr)
            setTotal(totalvalue)
        }

        if (cart.length > 0) {

            initializeCart()
            console.log(cart)
        }
        else {
            setCartdetails([])
            setTotal(0)
        }


    }, [cart])


    return (
        <div>
            <Navbar />
            {/* { cart.map(item => <div>{item.productid} {item.quantity}</div> )} */}

            <div className='font-bold text-2xl mt-4 px-5 flex justify-center items-center gap-4' > <span> Your total : ${total} </span> <Link href={"/cart-checkout"}> <button className='bg-green-600 text-white px-3 py-1 rounded-xl cursor-pointer hover:bg-green-800 '>Checkout</button></Link>  </div>
            <div onClick={clearCart} className="flex justify-center"><button className='bg-red-600 text-white font-bold text-lg rounded-2xl px-2 py-1 cursor-pointer hover:bg-red-700 mt-4 '>Clear Cart</button></div>
            <div className="flex py-5  flex-wrap">
                {cartdetails.filter(product => product.quantity > 0).map((product) => <div className='flex flex-col' key={product._id}  >
                    <Link href={`/products/${product._id}`}>
                        <Product src={product.image} title={product.name} price={product.price} />
                    </Link>

                    <div className='flex  w-[200px] ml-22 gap-4 items-center mt-2'>
                        <button onClick={() => handlesubtractitem(product._id, product.quantity)} className='px-4 py-1 bg-black text-white rounded-2xl font-extrabold text-lg hover:bg-gray-800 cursor-pointer'>-</button>
                        <div >quantity: {product.quantity}</div>
                        <button onClick={() => handleadditem(product._id)} className='px-4 py-1 bg-black text-white rounded-2xl font-extrabold text-lg hover:bg-gray-800 cursor-pointer'>+</button>
                    </div>
                </div>
                )}
            </div>

        </div>
    )
}

export default page
