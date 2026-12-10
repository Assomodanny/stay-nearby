# StayNearby

**Find a place to stay, wherever your journey takes you.**

StayNearby is a frontend-only web app that helps travelers who arrive somewhere unfamiliar, often late at night, find hotels near their current location, see them on a satellite map, and get walking or driving directions.

> Academic project by [Your name], [Matric number], [Department, University].

## Features

- Find nearby hotels using the browser's location, or search any city, town, or area by name
- Hotel list and interactive satellite map kept in sync, with a street-map option
- Search by name, sort, and filter by distance, amenities, and phone number
- Hotel details page with contact information and a confirm-before-traveling notice
- Walking and driving routes with distance, time, and step-by-step directions
- Save favorite hotels, kept in the browser after a refresh
- Loading skeletons and helpful messages for every failure: location denied, offline, services down, no results
- Responsive design for phones, tablets, laptops, and desktops
- Keyboard-friendly, with semantic HTML, labelled controls, and reduced-motion support

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router, Leaflet and React Leaflet, Local Storage.

## Data sources

| Purpose | Service |
|---|---|
| User location | Browser Geolocation API |
| Hotels | OpenStreetMap data via the Overpass API (Nominatim as backup) |
| Place search | Nominatim |
| Routes | OSRM on routing.openstreetmap.de (separate car and foot profiles) |
| Satellite images | Esri World Imagery |
| Street map | OpenStreetMap tiles |

## Honest limitations

- Hotel data comes from OpenStreetMap contributors. Phone numbers, websites, and amenities appear **only when recorded**. Ratings are not available, so none are shown.
- Coverage varies by area. Small towns may have few or no listed hotels.
- StayNearby does **not** show room availability or prices, and does not take bookings. Always confirm with the property.
- Distances on cards are straight-line estimates. Route distances and times come from the routing service and ignore traffic.
- The public APIs are free and rate-limited. The app caches results, tries several Overpass servers, falls back to Nominatim, and offers clearly labelled demonstration data if everything fails.

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Location access works on `localhost` and on HTTPS sites only.

## Project structure

```
src/
  components/   reusable UI (cards, map, filters, panels)
  pages/        Home, NearbyHotels, HotelDetails, Directions, Favorites, NotFound
  hooks/        useGeolocation, useHotels, useFavorites, useRoute, useHotelById
  services/     locationService, hotelService, routingService (all API calls)
  types/        TypeScript interfaces
  utils/        distance maths, storage, filtering, map icons
  data/         clearly labelled sample hotels
```

## How it works

Pages show data, hooks hold state, services talk to APIs, and types describe the data. Components never call an API directly, so a failing service is fixed in one file.

## Credits

Map data © OpenStreetMap contributors. Satellite imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community. Routing by OSRM (FOSSGIS). Maps by Leaflet. Icons by Lucide. Photos from [Unsplash / Pexels, add photographer names].

Sample hotels and testimonials in this project are fictional and labelled as samples in the app.