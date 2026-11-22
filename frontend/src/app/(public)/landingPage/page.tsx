import HeroSec from "./src/heroSec"
import Features from "./src/features"
import NavBar from "./src/navBar"
import Business from "./src/Aibusiness"
import HowItWorks from "./src/howItWorks"

export default function LandingPage() {
    return (
        <div>
            <NavBar/>
            <HeroSec/>
            <Features/>
            <Business/>
            <HowItWorks/>
        </div>
    )
}