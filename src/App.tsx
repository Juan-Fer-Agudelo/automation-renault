import { BorrowLabSection } from './components/BorrowLabSection';
import { EcosystemSection } from './components/EcosystemSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PerformanceSection } from './components/PerformanceSection';
import { PillarsSection } from './components/PillarsSection';

export default function App() {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F3F4F6]">
      <Navbar />
      <main>
        <HeroSection />
        <PillarsSection />
        <BorrowLabSection />
        <EcosystemSection />
        <PerformanceSection />
      </main>
      <Footer />
    </div>
  );
}
