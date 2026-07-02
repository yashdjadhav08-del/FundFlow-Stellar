import Navbar from "../components/layout/Navbar";
import Hero from "../components/layout/Hero";
import FeaturedCampaigns from "../components/layout/FeaturedCampaigns";
import Stats from "../components/layout/Stats";
import HowItWorks from "../components/layout/HowItWorks";

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Stats />
      <FeaturedCampaigns />
      <HowItWorks />
    </>
  );
}

export default Home;