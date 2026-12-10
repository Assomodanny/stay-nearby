import type { Hotel } from '../types/hotel'

// DEMONSTRATION DATA ONLY. These are fictional hotels used to show the layout.
// They are not real businesses and are never mixed into live search results.
export const sampleHotels: Hotel[] = [
  {
    id: 'sample-1',
    name: 'Sample Garden Lodge',
    coordinates: { latitude: 9.0765, longitude: 7.3986 },
    address: 'Demonstration address, Abuja',
    amenities: ['Wi-Fi', 'Parking'],
    imageUrl: '/images/hotel-1.jpg',
    source: 'sample',
  },
  {
    id: 'sample-2',
    name: 'Sample City Inn',
    coordinates: { latitude: 9.0579, longitude: 7.4951 },
    address: 'Demonstration address, Abuja',
    amenities: ['Air conditioning', 'Restaurant'],
    imageUrl: '/images/hotel-2.jpg',
    source: 'sample',
  },
  {
    id: 'sample-3',
    name: 'Sample Traveller’s Rest',
    coordinates: { latitude: 9.0820, longitude: 7.4891 },
    address: 'Demonstration address, Abuja',
    amenities: ['Wi-Fi', '24-hour reception'],
    imageUrl: '/images/hotel-3.jpg',
    source: 'sample',
  },
]