
import React from 'react'
import ProdCat from './ProdCat'
import Link from 'next/link'


const CatBar = () => {

    
    

  return (
    <div className="flex overflow-x-auto scrollbar-hide mt-5 w-screen gap-4 px-2 justify-center">

      
    <Link href={"/products/category/shirt"}>
    <ProdCat src="images/shirt.jpg" iname="T-shirt" />
    </Link>
    <Link href={"/products/category/jacket"}>
    <ProdCat src="images/jacket.jpg" iname="jacket" />
    </Link>
    <Link href={"/products/category/tshirt"}>
    <ProdCat src="images/black_tshirt.jpg" iname="shirt" />
    </Link>
    <Link href={"/products/category/jeans"}>
    <ProdCat src="images/jeans.webp" iname="jeans" />
    </Link>
    <Link href={"/products/category/bag"}>
    <ProdCat src="images/bag.jpeg" iname="bags" />
    </Link>
    <Link href={"/products/category/shoes"}>
    <ProdCat src="images/shoes.webp" iname="shoes" />
    </Link>
    <Link href={"/products/category/watch"}>
    <ProdCat src="images/watch.jpg" iname="watches" />
    </Link>
    <Link href={"/products/category/cap"}>
    <ProdCat src="images/cap.avif" iname="caps" />
    </Link>
            </div>
  )
}

export default CatBar
