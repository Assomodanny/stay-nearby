import { useCallback, useEffect, useState } from 'react'
import type { Hotel } from '../types/hotel'
import { readStorage, writeStorage } from '../utils/storage'

const FAVORITES_KEY = 'staynearby:favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState<Hotel[]>(() =>
    readStorage<Hotel[]>(FAVORITES_KEY, []),
  )

  // Save to Local Storage every time the list changes.
  useEffect(() => {
    writeStorage(FAVORITES_KEY, favorites)
  }, [favorites])

  const isFavorite = useCallback(
    (id: string) => favorites.some((hotel) => hotel.id === id),
    [favorites],
  )

  const toggleFavorite = useCallback((hotel: Hotel) => {
    setFavorites((previous) =>
      previous.some((item) => item.id === hotel.id)
        ? previous.filter((item) => item.id !== hotel.id)
        : [...previous, hotel],
    )
  }, [])

  const clearFavorites = useCallback(() => setFavorites([]), [])

  return { favorites, isFavorite, toggleFavorite, clearFavorites }
}