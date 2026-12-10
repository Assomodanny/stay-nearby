import type { Coordinates } from './location'

export interface Hotel {
  id: string
  name: string
  coordinates: Coordinates
  // Everything below is optional on purpose:
  // OpenStreetMap often has no phone, website, or rating for a place.
  address?: string
  phone?: string
  website?: string
  rating?: number
  amenities: string[]
  imageUrl?: string
  distanceKm?: number
  // Lets the UI clearly label demo data versus live results
  source: 'live' | 'sample'
}