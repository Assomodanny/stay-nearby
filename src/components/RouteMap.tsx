import { useEffect, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Polyline, Popup } from 'react-leaflet'
import type { Hotel } from '../types/hotel'
import type { Coordinates } from '../types/location'
import type { RouteResult } from '../types/routing'
import MapBaseLayers from './MapBaseLayers'
import { hotelIcon, userIcon } from '../utils/mapIcons'

interface RouteMapProps {
  origin: Coordinates | null
  originLabel: string
  hotel: Hotel
  route: RouteResult | null
}

export default function RouteMap({ origin, originLabel, hotel, route }: RouteMapProps) {
  const [map, setMap] = useState<L.Map | null>(null)

  const originLat = origin?.latitude
  const originLon = origin?.longitude
  const destLat = hotel.coordinates.latitude
  const destLon = hotel.coordinates.longitude

  // Zoom to show the whole route, or both points, or just the hotel
  useEffect(() => {
    if (!map) return

    if (route && route.geometry.length > 1) {
      map.fitBounds(L.latLngBounds(route.geometry), { padding: [40, 40] })
    } else if (originLat !== undefined && originLon !== undefined) {
      map.fitBounds(
        L.latLngBounds([
          [originLat, originLon],
          [destLat, destLon],
        ]),
        { padding: [40, 40], maxZoom: 16 },
      )
    } else {
      map.setView([destLat, destLon], 15)
    }
  }, [map, route, originLat, originLon, destLat, destLon])

  return (
    <div className="relative isolate h-full w-full overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200">
      <MapContainer
        ref={setMap}
        center={[destLat, destLon]}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapBaseLayers />

        {route && (
          <>
            {/* White outline so the route stays visible on dark satellite photos */}
            <Polyline
              positions={route.geometry}
              pathOptions={{ color: '#ffffff', weight: 11, opacity: 0.85, lineCap: 'round' }}
            />
            <Polyline
              positions={route.geometry}
              pathOptions={{
                color: route.mode === 'driving' ? '#2563eb' : '#f59e0b',
                weight: 6,
                opacity: 1,
                // Walking is drawn as dots, driving as a solid line
                dashArray: route.mode === 'walking' ? '1 12' : undefined,
                lineCap: 'round',
              }}
            />
          </>
        )}

        {originLat !== undefined && originLon !== undefined && (
          <Marker position={[originLat, originLon]} icon={userIcon} title={originLabel}>
            <Popup>{originLabel}</Popup>
          </Marker>
        )}

        <Marker position={[destLat, destLon]} icon={hotelIcon} title={hotel.name}>
          <Popup>{hotel.name}</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}