import { useOutletContext } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { VisitCtaSection } from '../components/VisitCtaSection';
import { SmoothScrollProvider } from '../components/SmoothScrollProvider';
import { HomeStatement } from '../components/home/StatsStatement';
import { AboutLegacy } from '../components/home/AboutLegacy';
import { ProjectTiles } from '../components/home/ProjectTiles';
import { Testimonials } from '../components/home/Testimonials';
import { PressSection } from '../components/home/PressSection';
import { BrandIntro, useGlassPointer } from '../components/home/PageChrome';
import type { SiteOutletContext } from '../components/SiteLayout';

export function LandingPage() {
  const { onBookVisit } = useOutletContext<SiteOutletContext>();
  useGlassPointer();

  return (
    <SmoothScrollProvider>
      <BrandIntro />
      <main className="au-page" id="main">
        <HeroSection onBookVisit={onBookVisit} />
        <AboutLegacy />
        <HomeStatement />
        <ProjectTiles />
        <VisitCtaSection onBookVisit={onBookVisit} />
        <Testimonials />
        <PressSection />
      </main>
    </SmoothScrollProvider>
  );
}
