"use client";

import Image from "next/image";

const Explorebtn = () => {
  return (
    <button type="button" id="explore-btn" className="mt-7 mx-auto" onClick={()=>{
        console.log("CLICK!")
    }}>
      <a href="#events">Explore Events</a>
      <Image src ="/arrow-down.svg" height={24} width={24} alt="Arrow Down" />
    </button>
  ); 
};

export default Explorebtn;
