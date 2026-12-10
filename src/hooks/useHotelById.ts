import { useMemo } from 'react'
import type { Hotel } from '../types/hotel'
import { sampleHotels } from '../data/sampleHotels'
import { readStorage } from '../utils/storage'
import { LAST_RESULTS_KEY } from './useHotels'

/** Finds a hotel by id in the last search results, the saved hotels, or the sample data. */
export function useHotelById(id: string | undefined, favorites: Hotel[]): Hotel | undefined {
  return useMemo(() => {
    if (!id) return undefined
    const lastResults = readStorage<Hotel[]>(LAST_RESULTS_KEY, [])
    return [...lastResults, ...favorites, ...sampleHotels].find((hotel) => hotel.id === id)
  }, [id, favorites])
}