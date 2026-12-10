import type { Hotel } from '../types/hotel'

export type SortOption = 'nearest' | 'name' | 'rating'

export interface HotelFilters {
  query: string
  maxDistanceKm: number | null // null means "any distance"
  amenities: string[]
  hasPhone: boolean
  minRating: number | null // null means "any rating"
  sort: SortOption
}

export const DEFAULT_FILTERS: HotelFilters = {
  query: '',
  maxDistanceKm: null,
  amenities: [],
  hasPhone: false,
  minRating: null,
  sort: 'nearest',
}

// Used so hotels without a distance (sample data) sort to the end instead of breaking the sort
const FAR_AWAY_KM = Number.MAX_SAFE_INTEGER

export function applyFilters(hotels: Hotel[], filters: HotelFilters): Hotel[] {
  const query = filters.query.trim().toLowerCase()

  const matches = hotels.filter((hotel) => {
    if (query && !hotel.name.toLowerCase().includes(query)) return false

    // A hotel with no known distance is never hidden by the distance filter
    if (
      filters.maxDistanceKm !== null &&
      hotel.distanceKm !== undefined &&
      hotel.distanceKm > filters.maxDistanceKm
    ) {
      return false
    }

    if (filters.hasPhone && !hotel.phone) return false

    if (filters.minRating !== null && (hotel.rating === undefined || hotel.rating < filters.minRating)) {
      return false
    }

    // The hotel must have every amenity the user selected
    if (
      filters.amenities.length > 0 &&
      !filters.amenities.every((amenity) => hotel.amenities.includes(amenity))
    ) {
      return false
    }

    return true
  })

  // Copy before sorting so we never change the original list
  return [...matches].sort((a, b) => {
    const byDistance = (a.distanceKm ?? FAR_AWAY_KM) - (b.distanceKm ?? FAR_AWAY_KM)

    switch (filters.sort) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'rating':
        return (b.rating ?? -1) - (a.rating ?? -1) || byDistance
      default:
        return byDistance
    }
  })
}

/** Every amenity that appears on at least one hotel in the results. */
export function getAvailableAmenities(hotels: Hotel[]): string[] {
  const found = new Set<string>()
  hotels.forEach((hotel) => hotel.amenities.forEach((amenity) => found.add(amenity)))
  return [...found].sort()
}

export function hasAnyRating(hotels: Hotel[]): boolean {
  return hotels.some((hotel) => hotel.rating !== undefined)
}

/** How many filters are switched on (the sort order does not count). */
export function countActiveFilters(filters: HotelFilters): number {
  return (
    (filters.query.trim() ? 1 : 0) +
    (filters.maxDistanceKm !== null ? 1 : 0) +
    filters.amenities.length +
    (filters.hasPhone ? 1 : 0) +
    (filters.minRating !== null ? 1 : 0)
  )
}