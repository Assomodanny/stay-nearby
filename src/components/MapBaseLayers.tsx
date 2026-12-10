import { LayerGroup, LayersControl, TileLayer } from 'react-leaflet'

// Note the order in these Esri URLs: {z}/{y}/{x} (y comes before x)
const SATELLITE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const LABELS_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'
const STREET_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

const ESRI_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

interface MapBaseLayersProps {
  onTileError?: () => void
  onTileLoad?: () => void
}

const noop = () => {}

export default function MapBaseLayers({ onTileError = noop, onTileLoad = noop }: MapBaseLayersProps) {
  const eventHandlers = { tileerror: onTileError, tileload: onTileLoad }

  return (
    <LayersControl position="topright">
      <LayersControl.BaseLayer checked name="Satellite">
        <LayerGroup>
          <TileLayer
            url={SATELLITE_URL}
            attribution={ESRI_ATTRIBUTION}
            maxNativeZoom={18}
            maxZoom={19}
            eventHandlers={eventHandlers}
          />
          {/* Town and district names drawn on top of the photos */}
          <TileLayer url={LABELS_URL} maxNativeZoom={18} maxZoom={19} zIndex={2} />
        </LayerGroup>
      </LayersControl.BaseLayer>

      <LayersControl.BaseLayer name="Street map">
        <TileLayer
          url={STREET_URL}
          attribution={OSM_ATTRIBUTION}
          maxZoom={19}
          eventHandlers={eventHandlers}
        />
      </LayersControl.BaseLayer>
    </LayersControl>
  )
}