import { motion } from 'framer-motion'
import type { Hotel } from '../types/hotel'
import HotelCard from './HotelCard'

interface HotelListProps {
  hotels: Hotel[]
  isFavorite: (id: string) => boolean
  onToggleFavorite: (hotel: Hotel) => void
  selectedId?: string | null
  onSelect?: (id: string) => void
  // Compact = one card per row, used when the list sits beside the map
  compact?: boolean
}

export default function HotelList({
  hotels,
  isFavorite,
  onToggleFavorite,
  selectedId = null,
  onSelect,
  compact = false,
}: HotelListProps) {
  return (
    <ul className={compact ? 'grid gap-6' : 'grid gap-6 sm:grid-cols-2'}>
      {hotels.map((hotel, index) => (
        <motion.li
          key={hotel.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          // Cap the delay so a long list doesn't take forever to appear
          transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.05 }}
        >
          <HotelCard
            hotel={hotel}
            isFavorite={isFavorite(hotel.id)}
            onToggleFavorite={onToggleFavorite}
            isSelected={hotel.id === selectedId}
            onSelect={onSelect}
          />
        </motion.li>
      ))}
    </ul>
  )
}