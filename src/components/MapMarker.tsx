import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import type { Hotel } from '../types/hotel'
import { createHotelIcon } from '../utils/mapIcons'
import { formatDistance } from '../utils/distance'

interface MapMarkerProps {
  hotel: Hotel
  isSelected: boolean
  onSelect: (id: string) => void
  // Position in the results list, used to stagger the drop animation
  index: number
}

const STAGGER_MS = 90
const MAX_STAGGERED_PINS = 14 // pins after this one share the same delay
const INTRO_BUFFER_MS = 1500 // time for the drop, bounce and ripple to finish

export default function MapMarker({ hotel, isSelected, onSelect, index }: MapMarkerProps) {
  const markerRef = useRef<L.Marker>(null)
  const delayMs = Math.min(index, MAX_STAGGERED_PINS) * STAGGER_MS
  const [introDone, setIntroDone] = useState(false)

  // After the drop animation ends, switch to a plain icon so it never replays by accident
  useEffect(() => {
    const timer = setTimeout(() => setIntroDone(true), delayMs + INTRO_BUFFER_MS)
    return () => clearTimeout(timer)
  }, [delayMs])

  const icon = useMemo(
    () => createHotelIcon({ isSelected, intro: !introDone, delayMs }),
    [isSelected, introDone, delayMs],
  )

  // Open the popup whenever this hotel becomes the selected one
  useEffect(() => {
    if (isSelected) markerRef.current?.openPopup()
  }, [isSelected])

  return (
    <Marker
      ref={markerRef}
      position={[hotel.coordinates.latitude, hotel.coordinates.longitude]}
      icon={icon}
      zIndexOffset={isSelected ? 1000 : 0}
      eventHandlers={{ click: () => onSelect(hotel.id) }}
      title={hotel.name}
      alt={`Map marker for ${hotel.name}`}
    >
      <Popup>
        <div style={{ minWidth: 150 }}>
          <strong style={{ display: 'block' }}>{hotel.name}</strong>
          {hotel.distanceKm !== undefined && (
            <div style={{ margin: '4px 0' }}>{formatDistance(hotel.distanceKm)} away</div>
          )}
          <Link className="popup-link" to={`/hotel/${hotel.id}`}>
            View details
          </Link>
        </div>
      </Popup>
    </Marker>
  )
}