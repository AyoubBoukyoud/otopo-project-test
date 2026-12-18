import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Services } from './components/Services'
import { SocialProof } from './components/SocialProof'

function App() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Services />
        <SocialProof />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

export default App
