// src/components/MapView.jsx
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker colors based on category
const getMarkerColor = (category) => {
  const colors = {
    'National Park': '#10b981',
    'Beach': '#3b82f6',
    'Mountain': '#8b5cf6',
    'Cultural': '#f59e0b',
    'default': '#ef4444'
  };
  return colors[category] || colors.default;
};

// Create custom marker icon
const createCustomIcon = (category) => {
  const color = getMarkerColor(category);
  
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      font-size: 16px;
    ">📍</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const MapView = ({ destinations = [], height = '600px', center = [-1.2864, 36.8172], zoom = 6 }) => {
  const navigate = useNavigate();

  const handleMarkerClick = (destination) => {
    navigate(`/destinations/${destination.id}`);
  };

  // Nairobi coordinates as default center
  const defaultCenter = [-1.2864, 36.8172]; // Nairobi
  const defaultZoom = 6; // Shows all of Kenya

  return (
    <div style={{ height, width: '100%' }} className="rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        center={center || defaultCenter}
        zoom={zoom || defaultZoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {/* Always show markers if destinations exist */}
        {destinations && destinations.length > 0 && destinations.map((dest) => (
          <Marker
            key={dest.id}
            position={[dest.latitude, dest.longitude]}
            icon={createCustomIcon(dest.category)}
            eventHandlers={{
              click: () => handleMarkerClick(dest)
            }}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-gray-900 text-sm mb-1">
                  {dest.name}
                </h3>
                <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                  {dest.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs">
                    {dest.category}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkerClick(dest);
                    }}
                    className="text-primary-600 hover:text-primary-700 text-xs font-medium"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;