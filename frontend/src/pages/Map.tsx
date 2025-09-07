import React, { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { Icon } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { AQICard } from '../components/AQICard'
import { useAQIData } from '../hooks/useAQIData'

// Fix for default markers in react-leaflet
delete (Icon.Default.prototype as any)._getIconUrl
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const cities = [
  { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
]

function MapContent() {
  const [selectedCity, setSelectedCity] = useState('Delhi')
  const { data: aqiData, isLoading } = useAQIData(selectedCity)

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={[20.5937, 78.9629]} // Center of India
        zoom={5}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {cities.map((city) => (
          <Marker
            key={city.name}
            position={[city.lat, city.lng]}
            eventHandlers={{
              click: () => setSelectedCity(city.name),
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-gray-900">{city.name}</h3>
                <p className="text-sm text-gray-600">Click to view AQI data</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* City Selector */}
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 min-w-64">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
            Select City
          </h3>
          <div className="space-y-2">
            {cities.map((city) => (
              <button
                key={city.name}
                onClick={() => setSelectedCity(city.name)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors duration-200 ${
                  selectedCity === city.name
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AQI Card */}
      <div className="absolute top-4 right-4 z-10">
        {isLoading ? (
          <div className="animate-pulse bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 w-64">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        ) : aqiData ? (
          <div className="w-64">
            <AQICard data={aqiData} />
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 w-64">
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Unable to load AQI data
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Map() {
  return (
    <div className="h-screen">
      <div className="h-full">
        <MapContent />
      </div>
    </div>
  )
}
