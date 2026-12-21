import { useEffect } from 'react'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { LeadForm } from './components/LeadForm'
import { MotionLayer } from './components/MotionLayer'
import { Services } from './components/Services'
import { SocialProof } from './components/SocialProof'
import { useSite } from './content/useSite'

function App() {
  const { documentTitle } = useSite()

  useEffect(() => {
    document.title = documentTitle
  }, [documentTitle])

  return (
    <>
      <MotionLayer />
      <div aria-hidden="true" className="scroll-progress" />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Services />
        <SocialProof />
        <Faq />
        <LeadForm />
      </main>
      <Footer />
    </>
  )
}

export default App
