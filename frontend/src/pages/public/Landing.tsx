import CycleLoop from "../../components/landing/CycleLoop";
import FarmerGallery from "../../components/landing/FarmerGallery";
import FinalCta from "../../components/landing/FinalCta";
import Hero from "../../components/landing/Hero";
import NewsMarquee from "../../components/landing/NewsMarquee";
import ProblemStats from "../../components/landing/ProblemStats";
import RolesStrip from "../../components/landing/RolesStrip";
import SolutionScroll from "../../components/landing/SolutionScroll";
import Footer from "../../components/layout/Footer";
import Navbar from "../../components/layout/Navbar";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import ScrollProgress from "../../components/layout/ScrollProgress";

export default function Landing() {
  return (
    <>
      <ResponsiveBackground image="landing" overlay="dark" />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <FarmerGallery />
        <ProblemStats />
        <NewsMarquee />
        <CycleLoop />
        <SolutionScroll />
        <RolesStrip />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
