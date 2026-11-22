import HeroSec from "./src/heroSec";
import Features from "./src/features";
import NavBar from "./src/navBar";
import Business from "./src/Aibusiness";
import HowItWorks from "./src/howItWorks";

export default function LandingPage() {
  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#131725]">
      <NavBar />
      <HeroSec />
      <Features />
      <Business />
      <HowItWorks />
    </main>
  );
}