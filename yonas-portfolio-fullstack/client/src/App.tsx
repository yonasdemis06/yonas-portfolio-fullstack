import About from './components/About';
import Ambient from './components/Ambient';
import Constellation from './components/Constellation';
import Contact from './components/Contact';
import CursorGlow from './components/CursorGlow';
import Experience from './components/Experience';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import PortraitLayer from './components/PortraitLayer';
import ProjectsShowcase from './components/ProjectsShowcase';
import TechStrip from './components/TechStrip';
import Reviews from './components/Reviews';
import Services from './components/Services';

export default function App() {
  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-bold">
        Skip to content
      </a>
      <Ambient />
      <Constellation />
      <CursorGlow />
      <Navbar />
      <PortraitLayer />
      <main>
        <Hero />
        <About />
        <TechStrip />
        <ProjectsShowcase />
        <Services />
        <Reviews />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
