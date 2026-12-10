import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BedDouble, Compass, MapPin, Navigation } from 'lucide-react'
import SearchBar from './SearchBar'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
}

export default function Hero() {
  const navigate = useNavigate()

  const handleManualSearch = (query: string) => {
    navigate(`/nearby?q=${encodeURIComponent(query)}`)
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-amber-50">
      {/* Soft decorative blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-100 opacity-60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-amber-100 opacity-60 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        {/* Text side */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Hotel discovery for travellers
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-5 text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl"
          >
            Arrived late? Find a place to stay,{' '}
            <span className="text-brand-600">right where you are.</span>
          </motion.h1>

          <motion.p variants={item} className="mt-4 max-w-xl text-lg text-slate-600">
            StayNearby uses your location to show hotels around you on a map, with contact details
            and directions, so you can stop wandering and start resting.
          </motion.p>

          <motion.div variants={item} className="mt-8 max-w-xl">
            <SearchBar onSearch={handleManualSearch} />
          </motion.div>

          <motion.div variants={item} className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/nearby?locate=true')}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lg"
            >
              <Navigation className="h-5 w-5" aria-hidden="true" />
              Find Hotels Near Me
            </button>
            <button
              type="button"
              onClick={() => navigate('/nearby')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-500 hover:text-brand-700"
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Explore Hotels
            </button>
          </motion.div>
        </motion.div>

        {/* Image side */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
                    <img
            src="/images/hero.jpg"
            alt="A hotel building lit up at night"
            className="aspect-[4/3] w-full rounded-3xl object-cover object-center shadow-2xl lg:aspect-auto lg:h-[28rem]"
            fetchPriority="high"
          />

          {/* Floating card 1 */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-4 top-8 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl sm:-left-8"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">Nearby hotels</p>
              <p className="text-xs text-slate-500">Based on your location</p>
            </div>
          </motion.div>

          {/* Floating card 2 */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl sm:-right-6"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <BedDouble className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">Walking or driving</p>
              <p className="text-xs text-slate-500">Get directions</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}