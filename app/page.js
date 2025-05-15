
import Navbar from "./components/Navbar";
import Searchbar from "./components/Searchbar";
import Product from "./components/Product";
import Row from "./components/Row";
import Trouser from "./components/Trouser";
import CatBar from "./components/CatBar";
import Footer from "./components/Footer";
import Break from "./components/Break";

export default function Home() {
  return (
    <>
      <div className="">
        <Navbar />
        <Searchbar className="m-5" />
        <div className="landout relative">
        <img src="/images/banner.jpg" className="mt-10" alt=""  />
        <div className=" absolute top-[160px] left-[20px]">
          <div className="font-bold font-sans text-7xl text-green-950 p-3">vecchi vestiti da soldi</div>
          <div className="font-mono italic text-3xl px-7">Keeping France fashionable since 1825 </div>
          </div>
        </div>
        <div className="products">
          <div className="text-6xl font-mono mx-20 my-10 text-center">Products for you </div>
          <div className="h-[2px] bg-gray-200 mx-24"></div>

            <CatBar/>
          <Break />
          <Row title={"Tailored to impress, Worn to Lead"} category={"shirt"}/>
          <Break />
          <Row title={"Move Sharp. Look Sharper"} category={"jeans"}/>
          <Break />
          <Row title={"Where comfort meets cool"} category={"tshirt"}/>
          <Break />
          <Row title={"Step in Style, Walk with Confidence"} category={"shoes"}/>
          <Break />
          <Row title={"Own the Moment. Master the Time"} category={"watch"}/>
          <Break />
          

          {/* <Trouser title="Wear it like a classic Gentleman" /> */}
          <Footer/>
          
        </div>

      </div>
    </>
  );
}
