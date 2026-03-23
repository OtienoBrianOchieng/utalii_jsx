// src/components/MapView.jsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, Tooltip } from 'react-leaflet';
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

// Beautiful custom marker with name badge
const createCustomMarker = (destination, isHovered = false) => {
  const categoryColors = {
    'National Park': '#10b981',
    'Beach': '#3b82f6',
    'Mountain': '#8b5cf6',
    'Cultural': '#f59e0b',
    'default': '#ef4444'
  };
  
  const color = categoryColors[destination.category] || categoryColors.default;
  const isMara = destination.name.includes('Mara');
  
  // Emoji based on category
  const categoryEmoji = {
    'National Park': '🦁',
    'Beach': '🏖️',
    'Mountain': '⛰️',
    'Cultural': '🏛️',
    'default': '📍'
  };
  
  const emoji = categoryEmoji[destination.category] || categoryEmoji.default;
  
  // Create HTML for marker with name label
  const html = `
    <div class="marker-container" style="
      position: relative;
      cursor: pointer;
      transition: transform 0.2s;
      transform: ${isHovered ? 'scale(1.1)' : 'scale(1)'};
    ">
      <!-- Main marker circle -->
      <div style="
        background: ${color};
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-size: 24px;
        position: relative;
        z-index: 10;
      ">
        ${emoji}
      </div>
      
      <!-- Name badge below marker -->
      <div style="
        position: absolute;
        top: 48px;
        left: 50%;
        transform: translateX(-50%);
        background: white;
        color: ${color};
        font-weight: bold;
        font-size: 12px;
        padding: 4px 10px;
        border-radius: 20px;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        border: 1px solid ${color};
        z-index: 9;
        font-family: system-ui, -apple-system, sans-serif;
        backdrop-filter: blur(2px);
      ">
        ${destination.name.length > 20 ? destination.name.substring(0, 18) + '...' : destination.name}
      </div>
    </div>
  `;
  
  return L.divIcon({
    className: 'custom-marker-with-label',
    html: html,
    iconSize: [44, 70],
    iconAnchor: [22, 60],
    popupAnchor: [0, -55],
    tooltipAnchor: [0, -60]
  });
};

// Alternative: Elegant card-style markers (simpler version)
const createElegantMarker = (destination) => {
  const categoryColors = {
    'National Park': '#10b981',
    'Beach': '#3b82f6',
    'Mountain': '#8b5cf6',
    'Cultural': '#f59e0b',
    'default': '#ef4444'
  };
  
  const color = categoryColors[destination.category] || categoryColors.default;
  
  const html = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
    ">
      <div style="
        background: ${color};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        font-size: 18px;
        margin-bottom: 4px;
      ">
        ${destination.category === 'National Park' ? '🦁' : 
          destination.category === 'Beach' ? '🏖️' : 
          destination.category === 'Mountain' ? '⛰️' : 
          destination.category === 'Cultural' ? '🏛️' : '📍'}
      </div>
      <div style="
        background: rgba(0,0,0,0.75);
        color: white;
        font-size: 11px;
        font-weight: 500;
        padding: 3px 8px;
        border-radius: 12px;
        white-space: nowrap;
        font-family: system-ui;
        backdrop-filter: blur(4px);
        letter-spacing: 0.3px;
      ">
        ${destination.name}
      </div>
    </div>
  `;
  
  return L.divIcon({
    className: 'elegant-marker',
    html: html,
    iconSize: [80, 60],
    iconAnchor: [40, 55],
    popupAnchor: [0, -50]
  });
};

// Premium glass-morphism marker (modern look)
const createGlassMarker = (destination) => {
  const categoryColors = {
    'National Park': '#10b981',
    'Beach': '#3b82f6',
    'Mountain': '#8b5cf6',
    'Cultural': '#f59e0b',
    'default': '#ef4444'
  };
  
  const color = categoryColors[destination.category] || categoryColors.default;
  
  const html = `
    <div style="
      position: relative;
      cursor: pointer;
    ">
      <!-- Outer ring -->
      <div style="
        position: absolute;
        top: -8px;
        left: -8px;
        right: -8px;
        bottom: -8px;
        background: ${color}40;
        border-radius: 50%;
        animation: pulse 1.5s infinite;
      "></div>
      
      <!-- Main marker -->
      <div style="
        background: linear-gradient(135deg, ${color}, ${color}cc);
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        font-size: 24px;
        position: relative;
        z-index: 2;
      ">
        ${destination.category === 'National Park' ? '🦁' : 
          destination.category === 'Beach' ? '🏖️' : 
          destination.category === 'Mountain' ? '⛰️' : 
          destination.category === 'Cultural' ? '🏛️' : '📍'}
      </div>
      
      <!-- Name card -->
    </div>
  `;
  
  return L.divIcon({
    className: 'glass-marker',
    html: html,
    iconSize: [70, 100],
    iconAnchor: [35, 70],
    popupAnchor: [0, -65]
  });
};

const MapView = ({ destinations = [], height = '600px', center = [-1.2864, 36.8172], zoom = 6, markerStyle = 'glass' }) => {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState(null);
  
  // Choose marker style based on prop
  const getMarkerIcon = (destination) => {
    switch(markerStyle) {
      case 'elegant':
        return createElegantMarker(destination);
      case 'glass':
        return createGlassMarker(destination);
      case 'label':
        return createCustomMarker(destination, hoveredId === destination.id);
      default:
        return createGlassMarker(destination);
    }
  };

  const handleMarkerClick = (destination) => {
    navigate(`/destinations/${destination.id}`);
  };

  const defaultCenter = [-1.2864, 36.8172];
  const defaultZoom = 6;

  return (
    <div style={{ height, width: '100%' }} className="rounded-lg overflow-hidden shadow-lg">
      {/* Add animation styles */}
      <style>{`
        @keyframes pulse {
          0% {
            transform: scale(0.95);
            opacity: 0.7;
          }
          70% {
            transform: scale(1.2);
            opacity: 0;
          }
          100% {
            transform: scale(0.95);
            opacity: 0;
          }
        }
        
        .custom-marker-with-label:hover {
          transform: scale(1.05);
        }
        
        .elegant-marker:hover {
          filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
        }
        
        .glass-marker {
          transition: transform 0.2s;
        }
        
        .glass-marker:hover {
          transform: scale(1.05);
        }
      `}</style>
      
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
        
        {destinations && destinations.length > 0 && destinations.map((dest) => (
          <Marker
            key={dest.id}
            position={[dest.latitude, dest.longitude]}
            icon={getMarkerIcon(dest)}
            eventHandlers={{
              click: () => handleMarkerClick(dest),
              mouseover: () => setHoveredId(dest.id),
              mouseout: () => setHoveredId(null)
            }}
          >
            <Popup>
              <div className="p-3 min-w-[260px] max-w-[300px]">
                {/* Destination Image */}
                {dest.images?.[0] && (
                  <img
                    src={dest.images[0].url}
                    alt={dest.name}
                    className="w-full h-36 object-cover rounded-lg mb-3"
                  />
                )}
                
                {/* Destination Title */}
                <h3 className="font-bold text-lg text-gray-900 mb-1">
                  {dest.name}
                </h3>
                
                {/* Category Badge */}
                <span className="inline-block px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs mb-2">
                  {dest.category}
                </span>
                
                {/* Description */}
                <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                  {dest.description}
                </p>
                
                {/* Region */}
                <div className="text-xs text-gray-500 mb-3">
                  📍 {dest.region || 'Kenya'}
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkerClick(dest);
                    }}
                    className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-primary-700 transition"
                  >
                    View Details
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(`https://www.google.com/maps/search/${dest.latitude},${dest.longitude}`, '_blank');
                    }}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-200 transition"
                  >
                    Directions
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