import L from 'leaflet'

// The user's location: a pulsing blue dot
export const userIcon = L.divIcon({
  className: '',
  html: '<span class="user-dot"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12],
})

interface HotelIconOptions {
  isSelected: boolean
  // True while the pin is dropping in for the first time
  intro: boolean
  delayMs: number
}

export function createHotelIcon({ isSelected, intro, delayMs }: HotelIconOptions): L.DivIcon {
  const animation = intro ? 'pin-drop' : isSelected ? 'pin-bounce' : ''
  const style = intro ? ` style="--drop-delay:${delayMs}ms"` : ''

  return L.divIcon({
    className: '',
    html: `<div class="pin-anim ${animation}"${style}><div class="hotel-pin ${
      isSelected ? 'hotel-pin--selected' : ''
    }"></div></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 41],
    popupAnchor: [0, -38],
  })
}

// Still-pins without animation, used by the Directions map
export const hotelIcon = createHotelIcon({ isSelected: false, intro: false, delayMs: 0 })
export const selectedHotelIcon = createHotelIcon({ isSelected: true, intro: false, delayMs: 0 })