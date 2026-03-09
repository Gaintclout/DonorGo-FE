import Navbar from './LandingPageComponents/Navbar';
import HeroSection from './LandingPageComponents/HeroSection';
import HowItWorks from './LandingPageComponents/HowItWorks';
import Features from './LandingPageComponents/Features';
import BloodGroupsPreview from './LandingPageComponents/BloodGroupsPreview';
import CTASection from './LandingPageComponents/CTASection';
import Footer from './LandingPageComponents/Footer';

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <Features />
      <BloodGroupsPreview />
      <CTASection />
      <Footer />
    </div>
  );
};

export default LandingPage;
