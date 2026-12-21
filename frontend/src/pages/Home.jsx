import Hero from '../components/home/Hero'
import AboutSection from '../components/home/AboutSection'
import Services from '../components/home/Services'
import Doctors from '../components/home/Doctors'
import Facilities from '../components/home/Facilities'
import GallerySection from '../components/home/GallerySection'

export default function Home() {
  return (
    <main>
      <Hero />
      <AboutSection />
      <Services />
      <Doctors />
      <Facilities />
      <GallerySection />
    </main>
  )
}
