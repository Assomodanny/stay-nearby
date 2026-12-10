import { useEffect, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Popup } from 'react-leaflet'
import { AlertTriangle, LocateFixed } from 'lucide-react'
import type { Hotel } from '../types/hotel'
import type { Coordinates } from '../types/location'
import MapBaseLayers from './MapBaseLayers'
import MapMarker from './MapMarker'
import { userIcon } from '../utils/mapIcons'

interface HotelMapProps {
  hotels: Hotel[]
  userLocation: Coordinates | null
  originLabel: string
  selectedId: string | null
  onSelect: (id: string) => void
}

// Roughly the middle of Nigeria, used only until the real points are known
const DEFAULT_CENTER: L.LatLngTuple = [9.082, 8.6753]

export default function HotelMap({
  hotels,
  userLocation,
  originLabel,
  selectedId,
  onSelect,
}: HotelMapProps) {
  const [map, setMap] = useState<L.Map | null>(null)
  const [tilesFailed, setTilesFailed] = useState(false)

  const userLat = userLocation?.latitude
  const userLon = userLocation?.longitude

  const selectedHotel = hotels.find((hotel) => hotel.id === selectedId)
  const selectedLat = selectedHotel?.coordinates.latitude
  const selectedLon = selectedHotel?.coordinates.longitude

  // Zoom so that you and every hotel fit on screen whenever the results change
  useEffect(() => {
    if (!map) return

    const points: L.LatLngTuple[] = hotels.map((hotel) => [
      hotel.coordinates.latitude,
      hotel.coordinates.longitude,
    ])
    if (userLat !== undefined && userLon !== undefined) points.push([userLat, userLon])

    const first = points[0]
    if (!first) return

    if (points.length === 1) {
      map.setView(first, 15)
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 })
    }
  }, [map, hotels, userLat, userLon])

  // Fly to a hotel when it is selected from the list
  useEffect(() => {
    if (!map || selectedLat === undefined || selectedLon === undefined) return
    map.flyTo([selectedLat, selectedLon], Math.max(map.getZoom(), 15), { duration: 0.8 })
  }, [map, selectedLat, selectedLon])

  const returnToUser = () => {
    if (map && userLat !== undefined && userLon !== undefined) {
      map.flyTo([userLat, userLon], 15, { duration: 0.8 })
    }
  }

  return (
    <div className="relative isolate h-full w-full overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200">
      <MapContainer
        ref={setMap}
        center={DEFAULT_CENTER}
        zoom={6}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapBaseLayers
          onTileError={() => setTilesFailed(true)}
          onTileLoad={() => setTilesFailed(false)}
        />

        {userLat !== undefined && userLon !== undefined && (
          <Marker position={[userLat, userLon]} icon={userIcon} title={originLabel}>
            <Popup>{originLabel}</Popup>
          </Marker>
        )}

               {hotels.map((hotel, index) => (
          <MapMarker
            key={hotel.id}
            hotel={hotel}
            index={index}
            isSelected={hotel.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </MapContainer>

      {userLocation && (
        <button
          type="button"
          onClick={returnToUser}
          className="absolute bottom-6 right-3 z-[500] inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-lg ring-1 ring-slate-200 transition hover:text-brand-700"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {originLabel === 'You are here' ? 'My location' : 'Search center'}
        </button>
      )}

      {tilesFailed && (
        <div
          role="alert"
          className="absolute bottom-16 left-3 right-3 z-[500] flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 shadow"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          The map images could not load. Check your connection, or try the Street map option.
          The hotel list still works.
        </div>
      )}
    </div>
  )
}