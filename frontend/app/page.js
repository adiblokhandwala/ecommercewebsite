
import Navbar from "./components/Navbar";
import Searchbar from "./components/Searchbar";
import Product from "./components/Product";
import Row from "./components/Row";
import Trouser from "./components/Trouser";
import CatBar from "./components/CatBar";
import Footer from "./components/Footer";
import Break from "./components/Break";
import ScrollReveal from "./animations/scroll";





export default function Home() {

  

  return (
    <>
    
      <div className="max-w-screen overflow-x-hidden ">
        <Navbar />
        <Searchbar className="m-5" />
        <div className="landout relative  ">
        <img src="/images/banner.jpg" className="mt-10 h-[30vh] md:h-auto object-cover" alt=""  />
        <div className="absolute top-[10%] left-[5%]">
          <div className="text-lg font-bold font-sans md:text-7xl text-green-950 p-3">vecchi vestiti da soldi</div>
          <div className="text-sm font-mono italic md:text-3xl ">Keeping France fashionable since 1825 </div>
          </div>
        </div>
        <div className="products">
          <div className=" text-2xl md:text-6xl font-mono mx-15 md:mx-20 my-10 text-center">Products for you </div>
          <div className="h-[2px] bg-gray-200 mx-24"></div>

          <ScrollReveal>
            <CatBar/>
          </ScrollReveal>
          <Break />

          <ScrollReveal>

          <Row title={"Tailored to impress, Worn to Lead"} category={"shirt"}/>
          </ScrollReveal>
          <Break />

          <ScrollReveal>
          <Row title={"Move Sharp. Look Sharper"} category={"jeans"}/>
          </ScrollReveal>
          <Break />
          <ScrollReveal>
          <Row title={"Where comfort meets cool"} category={"tshirt"}/>
          </ScrollReveal>
          <Break />
          <ScrollReveal>
          <Row title={"Step in Style, Walk with Confidence"} category={"shoes"}/>
          </ScrollReveal>
          <Break />
          <ScrollReveal>
          <Row title={"Own the Moment. Master the Time"} category={"watch"}/>
          </ScrollReveal>
          <Break />
          

          {/* <Trouser title="Wear it like a classic Gentleman" /> */}
          <Footer/>
          
        </div>

      </div>
    </>
  );
}
