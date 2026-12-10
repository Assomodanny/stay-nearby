import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Heart,
  Info,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react'
import Hero from '../components/Hero'
import Reveal from '../components/Reveal'
import { sampleHotels } from '../data/sampleHotels'

const steps = [
  {
    icon: Navigation,
    title: 'Share your location',
    text: 'Allow location access, or type a city or area if you prefer.',
  },
  {
    icon: MapPin,
    title: 'See hotels around you',
    text: 'Browse nearby places in a list and on an interactive map.',
  },
  {
    icon: Route,
    title: 'Get directions',
    text: 'Choose walking or driving and follow the route to your pick.',
  },
]

const benefits = [
  { icon: Zap, title: 'Fast results', text: 'Find places around you in seconds, even late at night.' },
  { icon: ShieldCheck, title: 'Honest information', text: 'We only show details that exist. Nothing is made up.' },
  { icon: Heart, title: 'Save favourites', text: 'Keep hotels you like on your own device for later.' },
  { icon: Smartphone, title: 'Works on any screen', text: 'Designed for phones, tablets, and desktops.' },
]

// Clearly labelled sample testimonials, not real customers.
const testimonials = [
  { name: 'Sample Traveller A', text: 'Example feedback showing how this section will look.' },
  { name: 'Sample Traveller B', text: 'Another placeholder review used for demonstration only.' },
  { name: 'Sample Traveller C', text: 'A third sample comment to complete the layout.' },
]

export default function Home() {
  return (
    <>
      <Hero />

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="how-heading">
        <Reveal className="text-center">
          <h2 id="how-heading" className="text-3xl font-bold text-slate-900">How it works</h2>
          <p className="mt-2 text-slate-600">Three simple steps from arrival to check-in.</p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.15}>
              <div className="h-full rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <step.icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-brand-600">Step {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-white py-16" aria-labelledby="benefits-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="text-center">
            <h2 id="benefits-heading" className="text-3xl font-bold text-slate-900">
              Why use StayNearby
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.1}>
                <div className="h-full rounded-2xl bg-slate-50 p-6 transition hover:bg-brand-50">
                  <benefit.icon className="h-8 w-8 text-brand-600" aria-hidden="true" />
                  <h3 className="mt-4 font-bold text-slate-900">{benefit.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{benefit.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured hotels (sample) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-labelledby="featured-heading">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="featured-heading" className="text-3xl font-bold text-slate-900">
                Featured stays
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-amber-700">
                <Info className="h-4 w-4" aria-hidden="true" />
                Sample data for demonstration. Not real hotels.
              </p>
            </div>
            <Link
              to="/nearby"
              className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
            >
              Find real hotels near you <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {sampleHotels.map((hotel, index) => (
            <Reveal key={hotel.id} delay={index * 0.15}>
              <motion.article
                whileHover={{ y: -6 }}
                className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-xl"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={hotel.imageUrl}
                    alt={`Sample photo for ${hotel.name}`}
                    loading="lazy"
                   className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                    Sample
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-900">{hotel.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {hotel.address}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {hotel.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
                      >
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Testimonials (sample) */}
      <section className="bg-slate-900 py-16" aria-labelledby="testimonials-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="text-center">
            <h2 id="testimonials-heading" className="text-3xl font-bold text-white">
              What travellers might say
            </h2>
            <p className="mt-2 text-sm text-amber-400">Sample testimonials for demonstration only.</p>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, index) => (
              <Reveal key={t.name} delay={index * 0.15}>
                <blockquote className="h-full rounded-2xl bg-slate-800 p-6">
                  <p className="text-slate-300">“{t.text}”</p>
                  <footer className="mt-4 text-sm font-semibold text-white">{t.name}</footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-700 p-10 text-center text-white shadow-xl">
            <h2 className="text-3xl font-bold">Ready to find your stay?</h2>
            <p className="mt-2 text-brand-100">It only takes a moment.</p>
            <Link
              to="/nearby?locate=true"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Navigation className="h-5 w-5" aria-hidden="true" />
              Find Hotels Near Me
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}