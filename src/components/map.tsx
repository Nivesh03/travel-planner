import type { Location } from '@prisma/client'
import { Map as MapGL, Marker } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useRef, useState } from 'react'

export default function Map({ itineraries }: { itineraries: Array<Location> }) {
  const mapRef = useRef<any>(null)
  const center =
    itineraries.length > 0
      ? { lat: itineraries[0].lat, lng: itineraries[0].lng }
      : { lat: 0, lng: 0 }
  const [viewState, setViewState] = useState({
    longitude: center.lng,
    latitude: center.lat,
    zoom: 7,
  })
  return (
    <div className="flex-1 h-full w-full relative rounded-lg overflow-hidden">
      <MapGL
        ref={mapRef}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle={{
          version: 8,
          sources: {
            'light-tiles': {
              type: 'raster',
              tiles: [
                'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
                'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
                'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
                'https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
              ],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors, © CartoDB',
            },
          },
          layers: [
            {
              id: 'light-tiles',
              type: 'raster',
              source: 'light-tiles',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        }}
        attributionControl={false}
      >
        {itineraries.map((location) => (
          <Marker
            key={location.id}
            longitude={location.lng}
            latitude={location.lat}
            anchor="bottom"
          >
            <div className="group relative">
              <div
                title={location.locationTitle}
                className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-sm font-semibold cursor-pointer hover:bg-gray-800 hover:scale-105 transition-all duration-200 border-2 border-gray-700 relative"
              >
                {location.locationTitle}
              </div>
            </div>
          </Marker>
        ))}
      </MapGL>
    </div>
  )
}
