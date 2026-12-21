import HospitalSections from './HospitalSections'
import WebsiteSettings from './WebsiteSettings'
import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import Footer from './components/common/Footer'
import Loader from './components/common/Loader'
import ScrollToTop from './components/common/ScrollToTop'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Contact = lazy(() => import('./pages/Contact'))
const MedicalStore = lazy(() => import('./pages/MedicalStore'))

function PageContent({ onReady }) {
  useLayoutEffect(() => { onReady(true) }, [onReady])
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/medical-store" element={<MedicalStore />} />
        <Route path="*" element={null} />
      </Routes>
    </>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  return (
    <BrowserRouter>
      <WebsiteSettings>
      <HospitalSections>
      <Navbar />
      <Suspense fallback={ready ? null : <Loader />}>
        <PageContent onReady={setReady} />
      </Suspense>
      <Footer />
      </HospitalSections>
      </WebsiteSettings>
    </BrowserRouter>
  )
}
