"use client"
import React from 'react'

import { useParams } from 'next/navigation'
import { useState,useEffect,useRef } from 'react'

const page = () => {

    const params = useParams()
    const id = params.id

    const [product, setProduct] = useState()
    const [name, setName] = useState(" ")
        const [price, setPrice] = useState("");
        const [companyname, setCompanyname] = useState(" ")
        const [category, setCategory] = useState("")
        const [image, setImage] = useState(null)
        const [displaymessage, setDisplaymessage] = useState(" ")
        const fileInputRef = useRef(null)


         const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("id",id)
        if(name?.trim()) formData.append('name', name.trim())
        if(!isNaN(price))formData.append('price', price)
        if(companyname?.trim())formData.append("company", companyname.trim())
        if(category?.trim())formData.append("category", category.trim())
        if(image){
            formData.append("image", image)
        }



        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload`,
                {
                    method: "PUT",
                    body: formData
                }
            )
            const text = await res.text();
            setDisplaymessage(text);
            setName(" ");
            setPrice(" ");
            setCompanyname(" ");
            setCategory("");
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }

        }
        catch (err) {
            console.log(err)
            setDisplaymessage("upload failed");
        }

    }
    
        useEffect(() => {
            
            const getData = async () => {
              let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/data/${id}`)
              res = await res.json()
              setProduct(res)
              console.log(product)
            }
    
            getData()
            
            
        }, [])


if (!product) return <p>Loading product...</p>;

  return (
    <div>
      <div className="title text-5xl text-center mt-5">List your product here</div>
            <form onSubmit={(e) => handleSubmit(e)} className=' px-20 pt-20 flex flex-col gap-5 font-sans' encType='multipart/form-data'>
                {/* enctype is required to upload files */}
                <div className="flex flex-col">
                    <label htmlFor="name">Product Name:{product.name}</label>
                    <input onChange={(e) => setName(e.target.value)} value={name} type="text" name='name' id='name' className='bg-gray-200 p-1 px-3' />
                </div>
                <div className="flex flex-col">
                    <label htmlFor="price">Price: {product.price}</label>
                    <input onChange={(e) => setPrice(e.target.value)} value={price} type="number" name='price' id='price' className='bg-gray-200 p-1 px-3'  />
                </div>
                <div className="flex flex-col">
                    <label htmlFor="company">Company Name: {product.company}</label>
                    <input onChange={(e) => setCompanyname(e.target.value)} value={companyname} type="text" name='company' id='company' className='bg-gray-200 p-1 px-3'  />
                </div>
                {/* <div className="flex flex-col">
                    <label htmlFor="category">Category Name:</label>
                    <input onChange={(e) => setCategory(e.target.value)} value={category} type="text" name='category' id='category' className='bg-gray-200 p-1 px-3' required />
                </div> */}
                <div className="flex flex-col">
                    <label htmlFor="category">Category Name: {product.category}</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} name="category" id="category" className='bg-gray-200 p-1 px-3' >
                        <option value="">--Please choose an option--</option>
                        <option value="tshirt">T-shirt</option>
                        <option value="jacket">Jacket</option>
                        <option value="shirt">Shirt</option>
                        <option value="jeans">Jeans</option>
                        <option value="bag">Bag</option>
                        <option value="shoes">Shoes</option>
                        <option value="watch">Watch</option>
                        <option value="cap">Cap</option>
                    </select>
                </div>
                <div className="flex flex-col">

                    <label htmlFor="image">Image of Your Product:  </label>
                    <img src={product.image} width={200} alt="" />
                    <input onChange={(e) => setImage(e.target.files[0])} ref={fileInputRef} type="file" name='image' id='image' accept='image/* required' className='bg-gray-200 p-1 px-3 ' />
                </div>
                
                <div className='flex justify-center'>
                    <input type="submit" value="Done" className='w-[60%] bg-blue-400 text-white font-bold py-2 rounded-2xl' />
                </div>
            </form>
            {displaymessage && <div className='text-center text-xl mt-5 font-bold'>{displaymessage}</div>}

    </div>
  )
}

export default page
