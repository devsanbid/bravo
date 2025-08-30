import HeroSection from '@/components/landing/HeroSection'
import ServicesSection from '@/components/landing/ServicesSection'
import CountriesSection from '@/components/landing/CountriesSection'
import TestimonialsSection from '@/components/landing/TestimonialsSection'
import DirectorMessageSection from '@/components/landing/DirectorMessageSection'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <CountriesSection />
        <TestimonialsSection />
        <DirectorMessageSection />
      </main>
      <Footer />
    </div>
  )
}
