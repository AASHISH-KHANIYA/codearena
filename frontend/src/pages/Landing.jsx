import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import Stats from '../components/landing/Stats';
import PageTransition from '../components/ui/PageTransition';

export default function Landing() {
  return (
    <PageTransition>
      <PublicNavbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Stats />
      </main>
      <Footer />
    </PageTransition>
  );
}
