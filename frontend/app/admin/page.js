"use client"
import React, { useEffect,useState } from 'react'
import Link from 'next/link'

const page = () => {

    const [products, setProducts] = useState([])
    

    useEffect(() => {
        
        const getData = async () => {
          let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/data`)
          res = await res.json()
          setProducts(res)
          
        }

        getData()
        
        
    }, [])

    const handleDelete = async (id) => {
        if(confirm("are you sure want to delete this item?")){

            let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteitem`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({id:id})})
            res = await res.json()
            if(res.message ==="done"){
                setProducts(prevProducts =>
                    prevProducts.filter(product => product._id !== id)
                );
            }
            else{
                console.error("404: the request product to be deleted not found")
            }
        }
    }
    
    


  return (
    <div>
      <div className='text-4xl text-center mt-3'>Welcome Admin!</div>



<div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4'>

    {products.map(product=>

<div key={product._id} className="p-4">
  <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col">
    
    
    <img className="w-full h-48 object-cover" src={product.image} alt="Product Image" />

   
    <div className="p-4 flex-grow">
      <h2 className="text-xl font-semibold text-gray-800 mb-1">{product.name}</h2>
      <p className="text-sm text-gray-500 mb-2">Product ID: <span className="font-medium text-gray-700">{product._id}</span></p>

      <div className="flex justify-between items-center mb-2">
        <p className="text-sm text-gray-600">Company: <span className="font-medium">{product.company}</span></p>
        <p className="text-sm text-gray-600">Category: <span className="font-medium">{product.category}</span></p>
      </div>

      <p className="text-lg font-bold text-green-600 mb-4">${product.price}</p>

      
      <div className="flex justify-between gap-2">
        <Link href={`/admin/edit/${product._id}`}>
        <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
          ✏️ Edit
        </button>
        </Link>
        <button onClick={()=>{handleDelete(product._id)}} className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium">
          🗑️ Delete
        </button>
      </div>
    </div>

  </div>
</div>

)}
</div>




    </div>
  )
}

export default page
