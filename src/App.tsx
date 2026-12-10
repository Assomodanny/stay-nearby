import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import ErrorBoundary from './components/ErrorBoundary'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'

// These pages (and the heavy map library they use) only download when first visited.
const NearbyHotels = lazy(() => import('./pages/NearbyHotels'))
const HotelDetails = lazy(() => import('./pages/HotelDetails'))
const Directions = lazy(() => import('./pages/Directions'))
const Favorites = lazy(() => import('./pages/Favorites'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageLoader() {
  return (
    <div role="status" className="flex justify-center py-24">
      <Loader2 className="h-8 w-8 animate-spin text-brand-600" aria-hidden="true" />
      <span className="sr-only">Loading page</span>
    </div>
  )
}

// Wraps a page with its animation and a loading fallback
function renderPage(page: ReactNode) {
  return (
    <PageTransition>
      <Suspense fallback={<PageLoader />}>{page}</Suspense>
    </PageTransition>
  )
}

export default function App() {
  const location = useLocation()

  return (
    // "user" means: skip animations if the person has reduced motion switched on
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-700 focus:shadow-lg"
        >
          Skip to main content
        </a>

        <ScrollToTop />
        <Navbar />

        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <ErrorBoundary resetKey={location.pathname}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={renderPage(<Home />)} />
                <Route path="/nearby" element={renderPage(<NearbyHotels />)} />
                <Route path="/hotel/:id" element={renderPage(<HotelDetails />)} />
                <Route path="/directions/:id" element={renderPage(<Directions />)} />
                <Route path="/favorites" element={renderPage(<Favorites />)} />
                <Route path="*" element={renderPage(<NotFound />)} />
              </Routes>
            </AnimatePresence>
          </ErrorBoundary>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}