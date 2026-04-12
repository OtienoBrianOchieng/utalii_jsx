// src/components/MapView.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap, Polyline } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import debounce from 'lodash.debounce';
import { 
  FaSearch, FaTimes, FaMapMarkerAlt, FaFilter, FaArrowLeft, 
  FaRoad, FaLocationArrow, FaCompass, FaTachometerAlt, 
  FaClock, FaRuler, FaPlay, FaPause, FaRedo, FaCar,
  FaRoute, FaDirections, FaInfoCircle, FaCity, FaFlagCheckered,
  FaWalking, FaBicycle, FaBus, FaTrain, FaLayerGroup, FaVolumeUp, FaVolumeMute,
  FaMap, FaCrosshairs  // 🆕 for follow mode
} from 'react-icons/fa';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ==================== HELPER FUNCTIONS ====================
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// ==================== VEHICLE MARKER ====================
const VehicleMarker = ({ position, travelMode, isMoving, heading }) => {
  const map = useMap();
  const markerRef = useRef(null);

  const getVehicleIcon = useCallback((mode, moving, angle) => {
    const icons = {
      driving: { icon: '🚗', color: '#2563eb' },
      walking: { icon: '🚶', color: '#10b981' },
      cycling: { icon: '🚲', color: '#f59e0b' },
      bus: { icon: '🚌', color: '#8b5cf6' },
      train: { icon: '🚂', color: '#ef4444' }
    };
    
    const config = icons[mode] || icons.driving;
    const animation = moving ? 'pulse 1s infinite' : 'none';
    const rotation = angle !== undefined && angle !== null ? `rotate(${angle}deg)` : 'none';
    
    return L.divIcon({
      className: 'vehicle-marker',
      html: `<div style="
        background: ${config.color};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        font-size: 20px;
        animation: ${animation};
        transform: ${rotation};
        transition: all 0.3s ease;
      ">${config.icon}</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });
  }, []);

  useEffect(() => {
    if (!position || !map) return;

    if (!markerRef.current) {
      const icon = getVehicleIcon(travelMode, isMoving, heading);
      const marker = L.marker(position, { icon }).addTo(map);
      markerRef.current = marker;
    } else {
      const prevPos = markerRef.current.getLatLng();
      markerRef.current.setLatLng(position);
      const icon = getVehicleIcon(travelMode, isMoving, heading);
      markerRef.current.setIcon(icon);
      
      if (prevPos && isMoving) {
        const distance = calculateDistance(
          prevPos.lat, prevPos.lng,
          position[0], position[1]
        );
        if (distance > 0.1) {
          map.flyTo(position, 14, { duration: 1 });
        }
      }
    }
    
    return () => {
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
    };
  }, [position, map, travelMode, isMoving, heading, getVehicleIcon]);

  return null;
};

// ==================== MAP FOLLOW CONTROLLER (NEW) ====================
const MapFollowController = ({ position, isFollowing }) => {
  const map = useMap();
  
  useEffect(() => {
    if (isFollowing && position) {
      map.flyTo(position, map.getZoom(), {
        animate: true,
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [position, isFollowing, map]);

  return null;
};

// ==================== GPS TRACKER ====================
const GpsTracker = ({ routeCoords, onProgressUpdate, onLocationUpdate, isTracking, cumulativeDistance, onVehiclePositionUpdate, travelMode }) => {
  const map = useMap();
  const watchIdRef = useRef(null);
  const locationMarkerRef = useRef(null);
  const lastLocationRef = useRef(null);
  const lastSegmentIndexRef = useRef(0);
  const MOVEMENT_THRESHOLD = 0.015;
  const MAX_JUMP_THRESHOLD = 0.5;
  const SEARCH_WINDOW = 20;
  const isMountedRef = useRef(true);
  const autoRestoredRef = useRef(false);

  const findClosestPointWithDistance = useCallback((lat, lng, routePoints) => {
    if (!routePoints || routePoints.length === 0) return null;
    
    const startIdx = Math.max(0, lastSegmentIndexRef.current - SEARCH_WINDOW);
    const endIdx = Math.min(routePoints.length - 1, lastSegmentIndexRef.current + SEARCH_WINDOW);
    
    let minDistance = Infinity;
    let closestIndex = startIdx;
    
    for (let i = startIdx; i <= endIdx; i++) {
      const point = routePoints[i];
      const distance = calculateDistance(point[0], point[1], lat, lng);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    
    lastSegmentIndexRef.current = closestIndex;
    
    let traveledDistance = 0;
    for (let i = 0; i < closestIndex; i++) {
      traveledDistance += calculateDistance(
        routePoints[i][0], routePoints[i][1],
        routePoints[i + 1][0], routePoints[i + 1][1]
      );
    }
    
    if (minDistance > 0.05) {
      console.warn('GPS point too far from route, ignoring');
      return null;
    }
    
    if (closestIndex > 0 && closestIndex < routePoints.length - 1) {
      const partialDist = calculateDistance(
        routePoints[closestIndex - 1][0], routePoints[closestIndex - 1][1],
        lat, lng
      );
      traveledDistance += partialDist;
    }
    
    return { index: closestIndex, traveledDistance, position: [lat, lng] };
  }, []);

  const updateVehicleMarker = useCallback((latitude, longitude) => {
    if (!isMountedRef.current) return;
    if (!locationMarkerRef.current && map) {
      const vehicleIcon = L.divIcon({
        className: 'gps-vehicle-marker',
        html: `<div style="background: #2563eb; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 18px;">🚗</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      const marker = L.marker([latitude, longitude], { icon: vehicleIcon }).addTo(map);
      locationMarkerRef.current = marker;
    } else if (locationMarkerRef.current) {
      locationMarkerRef.current.setLatLng([latitude, longitude]);
    }
  }, [map]);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return false;
    }

    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    
    lastLocationRef.current = null;

    const id = navigator.geolocation.watchPosition(
      (position) => {
        if (!isMountedRef.current) return;
        
        const { latitude, longitude, heading } = position.coords;
        
        if (lastLocationRef.current) {
          const movedDistance = calculateDistance(
            lastLocationRef.current[0],
            lastLocationRef.current[1],
            latitude,
            longitude
          );
          if (movedDistance < MOVEMENT_THRESHOLD || movedDistance > MAX_JUMP_THRESHOLD) return;
        }
        
        lastLocationRef.current = [latitude, longitude];
        
        localStorage.setItem('lastGpsPosition', JSON.stringify({
          lat: latitude,
          lng: longitude,
          heading: heading || 0,
          timestamp: Date.now()
        }));
        
        onLocationUpdate([latitude, longitude]);
        
        if (routeCoords && routeCoords.length > 0 && cumulativeDistance > 0) {
          const result = findClosestPointWithDistance(latitude, longitude, routeCoords);
          if (result) {
            const progressPercent = (result.traveledDistance / cumulativeDistance) * 100;
            const clampedProgress = Math.min(100, Math.max(0, progressPercent));
            onProgressUpdate(clampedProgress);
            onVehiclePositionUpdate([latitude, longitude], heading || 0);
            
            localStorage.setItem('lastProgress', JSON.stringify({
              progress: clampedProgress,
              timestamp: Date.now()
            }));
          }
        }
        
        updateVehicleMarker(latitude, longitude);
      },
      (error) => {
        console.error('GPS error:', error);
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    );
    
    watchIdRef.current = id;
    console.log('📍 GPS tracking started, watchId:', id);
    return true;
  }, [routeCoords, cumulativeDistance, onProgressUpdate, onLocationUpdate, onVehiclePositionUpdate, updateVehicleMarker, findClosestPointWithDistance]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      console.log('🛑 GPS tracking stopped, watchId:', watchIdRef.current);
    }
    if (locationMarkerRef.current && map) {
      map.removeLayer(locationMarkerRef.current);
    }
    watchIdRef.current = null;
    locationMarkerRef.current = null;
    lastLocationRef.current = null;
  }, [map]);

  useEffect(() => {
    isMountedRef.current = true;
    
    const savedTrackingState = localStorage.getItem('gpsTrackingState');
    const savedGpsActive = localStorage.getItem('gpsActive');
    
    if (!autoRestoredRef.current && routeCoords?.length > 0) {
      const shouldAutoRestore = savedGpsActive === 'true' || 
                                (savedTrackingState && JSON.parse(savedTrackingState)?.gps?.active);
      
      if (shouldAutoRestore && !watchIdRef.current) {
        console.log('🔄 Auto-restoring GPS tracking after page load/reload');
        startTracking();
        autoRestoredRef.current = true;
      }
    }
    
    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [routeCoords, startTracking]);

  useEffect(() => {
    if (isTracking && routeCoords?.length > 0) {
      if (!watchIdRef.current) {
        startTracking();
      }
      localStorage.setItem('gpsActive', 'true');
    } else if (!isTracking && watchIdRef.current) {
      stopTracking();
      localStorage.setItem('gpsActive', 'false');
    }
  }, [isTracking, routeCoords, startTracking, stopTracking]);

  return null;
};

// ==================== ROUTE NAVIGATION PANEL ====================
const RouteNavigation = ({ 
  onRouteCalculated, 
  onProgressUpdate,
  onClearRoute,
  showRoutePanel,
  setShowRoutePanel,
  currentSpeed,
  onSpeedChange,
  isSimulating,
  setIsSimulating,
  travelProgress,
  routeExists,
  onSimulationStart,
  onSimulationPause,
  onSimulationReset,
  isGpsTracking,
  onGpsTrackingToggle,
  onGetCurrentLocation,
  travelMode,
  onTravelModeChange,
  totalDistance,
  eta
}) => {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCoords, setOriginCoords] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(currentSpeed || 80);
  const [routeInstructions, setRouteInstructions] = useState([]);
  const [showDirections, setShowDirections] = useState(false);
  const [routeSummary, setRouteSummary] = useState(null);
  const [localTravelMode, setLocalTravelMode] = useState(travelMode || 'driving');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const speechSynthRef = useRef(null);

  const travelModes = {
    driving: { name: 'Driving', icon: <FaCar />, defaultSpeed: 80, maxSpeed: 120, minSpeed: 20 },
    walking: { name: 'Walking', icon: <FaWalking />, defaultSpeed: 5, maxSpeed: 8, minSpeed: 2 },
    cycling: { name: 'Cycling', icon: <FaBicycle />, defaultSpeed: 15, maxSpeed: 25, minSpeed: 5 },
    bus: { name: 'Bus', icon: <FaBus />, defaultSpeed: 60, maxSpeed: 100, minSpeed: 30 },
    train: { name: 'Train', icon: <FaTrain />, defaultSpeed: 70, maxSpeed: 120, minSpeed: 40 }
  };

  const geocodeAddress = useCallback(async (address) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        { headers: { 'User-Agent': 'KenyaExplorer/1.0' } }
      );
      const data = await response.json();
      if (data && data[0]) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), name: data[0].display_name };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  }, []);

  const debouncedGeocode = useCallback(
    debounce(async (value, setter) => {
      const coords = await geocodeAddress(value);
      if (coords) setter([coords.lat, coords.lng]);
    }, 500),
    [geocodeAddress]
  );

  const handleOriginChange = useCallback((value) => {
    setOrigin(value);
    if (value.trim()) debouncedGeocode(value, setOriginCoords);
  }, [debouncedGeocode]);

  const handleDestinationChange = useCallback((value) => {
    setDestination(value);
    if (value.trim()) debouncedGeocode(value, setDestinationCoords);
  }, [debouncedGeocode]);

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setOriginCoords([latitude, longitude]);
          onGetCurrentLocation([latitude, longitude]);
          
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18`,
              { headers: { 'User-Agent': 'KenyaExplorer/1.0' } }
            );
            const data = await response.json();
            
            if (data && data.address) {
              const addr = data.address;
              const components = [];
              if (addr.road) components.push(addr.road);
              if (addr.neighbourhood) components.push(addr.neighbourhood);
              if (addr.suburb) components.push(addr.suburb);
              if (addr.city || addr.town || addr.village) components.push(addr.city || addr.town || addr.village);
              const displayName = components.length > 0 ? components.join(', ') : data.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
              setOrigin(displayName);
            } else {
              setOrigin(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
            }
          } catch {
            setOrigin(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          alert('Unable to get your location. Please enable high-accuracy location services.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  }, [onGetCurrentLocation]);

  const calculateRoute = useCallback(async () => {
    if (!originCoords || !destinationCoords) {
      alert('Please set both origin and destination');
      return;
    }
    setLoading(true);
    const [originLat, originLng] = originCoords;
    const [destLat, destLng] = destinationCoords;
    const start = `${originLng},${originLat}`;
    const end = `${destLng},${destLat}`;
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson&steps=true`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.code === 'Ok' && data.routes?.length) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map(c => [c[1], c[0]]);
        const distanceKm = route.distance / 1000;
        const durationMinutes = route.duration / 60;
        const instructions = [];
        let stepCounter = 1;
        for (const leg of route.legs) {
          for (const step of leg.steps) {
            if (step.maneuver) {
              let instruction = step.maneuver.instruction;
              if (instruction.includes('Head')) instruction = '🚗 Head';
              else if (instruction.includes('Turn left')) instruction = '⬅️ Turn left';
              else if (instruction.includes('Turn right')) instruction = '➡️ Turn right';
              else if (instruction.includes('Continue')) instruction = '🔄 Continue straight';
              else if (instruction.includes('Arrive')) instruction = '🏁 Arrive';
              instructions.push({
                id: stepCounter++,
                instruction,
                distance: step.distance / 1000,
                duration: step.duration / 60,
                name: step.name || 'road'
              });
            }
          }
        }
        setRouteInstructions(instructions);
        setRouteSummary({ distance: distanceKm, duration: durationMinutes, origin, destination });
        onRouteCalculated({ coordinates, distance: distanceKm, duration: durationMinutes, instructions });
        setShowDirections(true);
        if (voiceEnabled && speechSynthRef.current) {
          speechSynthRef.current.speak(`Route calculated. Total distance ${distanceKm.toFixed(1)} kilometers. Estimated time ${Math.floor(durationMinutes)} minutes.`);
        }
      } else {
        alert('No route found.');
      }
    } catch (error) {
      console.error('Route error:', error);
      alert('Failed to calculate route.');
    } finally {
      setLoading(false);
    }
  }, [originCoords, destinationCoords, origin, destination, onRouteCalculated, voiceEnabled]);

  const handleSpeedChange = useCallback((newSpeed) => {
    setSpeed(newSpeed);
    onSpeedChange(newSpeed);
  }, [onSpeedChange]);

  const handleTravelModeChange = useCallback((mode) => {
    setLocalTravelMode(mode);
    onTravelModeChange(mode);
    const newSpeed = travelModes[mode].defaultSpeed;
    setSpeed(newSpeed);
    onSpeedChange(newSpeed);
  }, [onTravelModeChange, onSpeedChange]);

  const toggleVoice = useCallback(() => {
    if (!voiceEnabled) {
      speechSynthRef.current = window.speechSynthesis;
      speechSynthRef.current.speak('Voice guidance enabled');
    }
    setVoiceEnabled(!voiceEnabled);
  }, [voiceEnabled]);

  if (!showRoutePanel) return null;

  return (
    <div className="absolute top-20 right-4 z-[1000] bg-white rounded-xl shadow-2xl w-96 max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto">
      <div className="p-4 sticky top-0 bg-white border-b">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-900 flex items-center"><FaCar className="text-primary-600 mr-2" />Route Navigation</h3>
          <button onClick={() => setShowRoutePanel(false)} className="text-gray-400 hover:text-gray-600"><FaTimes /></button>
        </div>
      </div>
      <div className="p-4">
        <div className="mb-3">
          <label className="text-xs font-medium text-gray-600 block mb-1">📍 Origin</label>
          <div className="flex gap-2">
            <input type="text" value={origin} onChange={(e) => handleOriginChange(e.target.value)} placeholder="Enter starting point..." className="flex-1 px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500" />
            <button onClick={getCurrentLocation} className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200" title="Use my location (high accuracy)"><FaLocationArrow className="text-primary-600" /></button>
          </div>
        </div>
        <div className="mb-3">
          <label className="text-xs font-medium text-gray-600 block mb-1">🏁 Destination</label>
          <input type="text" value={destination} onChange={(e) => handleDestinationChange(e.target.value)} placeholder="Enter destination..." className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500" />
        </div>
        <div className="mb-3">
          <label className="text-xs font-medium text-gray-600 block mb-1">Travel Mode</label>
          <div className="flex gap-2 flex-wrap">
            {Object.entries(travelModes).map(([key, mode]) => (
              <button key={key} onClick={() => handleTravelModeChange(key)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1 ${localTravelMode === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{mode.icon}<span>{mode.name}</span></button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label className="text-xs font-medium text-gray-600 block mb-1 flex items-center"><FaTachometerAlt className="mr-1" />Speed: {speed} km/h</label>
          <input type="range" min={travelModes[localTravelMode].minSpeed} max={travelModes[localTravelMode].maxSpeed} step="1" value={speed} onChange={(e) => handleSpeedChange(parseInt(e.target.value))} className="w-full" />
        </div>
        <div className="flex gap-2 mb-3">
          <button onClick={calculateRoute} disabled={loading} className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition disabled:opacity-50 flex items-center justify-center gap-2"><FaRoute />{loading ? 'Calculating...' : 'Get Route'}</button>
          <button onClick={() => { setOrigin(''); setDestination(''); setOriginCoords(null); setDestinationCoords(null); setRouteInstructions([]); setRouteSummary(null); onClearRoute(); }} className="px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"><FaRedo /></button>
        </div>
        {routeExists && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-medium text-gray-600">Journey Simulation</label>
              <button onClick={toggleVoice} className="text-xs flex items-center gap-1 text-gray-500">{voiceEnabled ? <FaVolumeUp /> : <FaVolumeMute />}Voice</button>
            </div>
            <div className="flex gap-2">
              <button onClick={onSimulationStart} disabled={isSimulating} className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"><FaPlay size={12} />Start</button>
              <button onClick={onSimulationPause} disabled={!isSimulating} className="flex-1 bg-yellow-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-yellow-700 disabled:opacity-50 flex items-center justify-center gap-2"><FaPause size={12} />Pause</button>
              <button onClick={onSimulationReset} className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 flex items-center justify-center gap-2"><FaRedo size={12} />Reset</button>
            </div>
            {travelProgress > 0 && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1"><span>Progress</span><span>{travelProgress.toFixed(0)}%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-primary-600 h-2 rounded-full transition-all duration-300" style={{ width: `${travelProgress}%` }}></div></div>
              </div>
            )}
          </div>
        )}
        {routeExists && (
          <div className="mt-3 pt-3 border-t">
            <label className="text-xs font-medium text-gray-600 block mb-2">GPS Tracking</label>
            <button onClick={onGpsTrackingToggle} className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${isGpsTracking ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}><FaLocationArrow />{isGpsTracking ? 'Stop GPS Tracking' : 'Start GPS Tracking'}</button>
            {isGpsTracking && <p className="text-xs text-green-600 mt-2 text-center">📍 GPS active</p>}
          </div>
        )}
        {routeInstructions.length > 0 && (
          <button onClick={() => setShowDirections(!showDirections)} className="mt-3 w-full bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center justify-center gap-2"><FaDirections />{showDirections ? 'Hide Directions' : 'Show Directions'}</button>
        )}
      </div>
      {showDirections && routeInstructions.length > 0 && routeSummary && (
        <div className="border-t bg-gray-50 max-h-96 overflow-y-auto">
          <div className="p-4">
            <div className="mb-4 p-3 bg-primary-50 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm"><FaCity /><span>{routeSummary.origin.split(',')[0]}</span><FaArrowRight /><FaFlagCheckered /><span>{routeSummary.destination.split(',')[0]}</span></div>
              <div className="text-xs text-gray-500">{routeSummary.distance.toFixed(1)} km • {Math.floor(routeSummary.duration)} min</div>
            </div>
            <div className="space-y-2">
              {routeInstructions.map((step) => (
                <div key={step.id} className="flex items-start gap-3 p-2 hover:bg-white rounded-lg">
                  <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0">{step.id}</div>
                  <div className="flex-1"><div className="text-sm text-gray-800">{step.instruction}</div>{step.name !== 'road' && <div className="text-xs text-gray-500 mt-1 flex items-center gap-1"><FaRoad size={10} />{step.name}</div>}</div>
                  <div className="text-right"><div className="text-xs font-medium text-gray-600">{step.distance.toFixed(1)} km</div><div className="text-xs text-gray-400">{Math.round(step.duration)} min</div></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== MINIMAP ====================
const MiniMap = ({ routeCoords, coveredCoords, vehiclePosition, isVisible, onToggle }) => {
  if (!isVisible) return null;

  const hasRoute = routeCoords && routeCoords.length > 0;
  const safePosition = vehiclePosition || (hasRoute ? routeCoords[0] : null);

  const bounds = useMemo(() => {
    if (!hasRoute) return null;
    const lats = routeCoords.map(c => c[0]);
    const lngs = routeCoords.map(c => c[1]);
    return L.latLngBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]]);
  }, [routeCoords, hasRoute]);

  return (
    <div className="absolute bottom-4 right-4 z-[2000] bg-white rounded-xl shadow-2xl overflow-hidden border-2 border-gray-200"
         style={{ width: '200px', height: '150px' }}>
      <div className="absolute top-1 right-1 z-[2001]">
        <button onClick={onToggle} className="bg-white/90 rounded-full p-1 shadow-md hover:bg-gray-100" title="Hide minimap"><FaTimes size={12} /></button>
      </div>
      <MapContainer center={bounds ? bounds.getCenter() : [0,0]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false} dragging={true} touchZoom={true} scrollWheelZoom={false} doubleClickZoom={false} boxZoom={false} keyboard={false} attributionControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {bounds && <MiniMapBounds bounds={bounds} />}
        {hasRoute && (
          <>
            <Polyline positions={routeCoords} color="black" weight={4} opacity={0.6} />
            {coveredCoords.length > 0 && <Polyline positions={coveredCoords} color="red" weight={4} opacity={0.9} />}
          </>
        )}
        {safePosition && (
          <Marker position={safePosition} icon={L.divIcon({
            className: 'minimap-vehicle',
            html: '<div style="background:#2563eb; width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 0 4px rgba(0,0,0,0.5);"></div>',
            iconSize: [12,12],
            iconAnchor: [6,6]
          })} />
        )}
      </MapContainer>
    </div>
  );
};

const MiniMapBounds = ({ bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.isValid()) map.fitBounds(bounds, { padding: [10, 10], animate: false });
  }, [bounds, map]);
  return null;
};

// ==================== MAIN MAPVIEW ====================
const MapView = ({ destinations = [], height = '100%', center = [-1.2864, 36.8172], zoom = 6 }) => {
  const navigate = useNavigate();
  const simulationIntervalRef = useRef(null);
  
  const [search, setSearch] = useState({ location: null, zoom: null });
  const [filters, setFilters] = useState({ category: 'All', region: null });
  const [panels, setPanels] = useState({ rightPanel: false, routePanel: false, tileSelector: false });
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [categories, setCategories] = useState(['All']);
  const [regions, setRegions] = useState([]);
  const [currentTileProvider, setCurrentTileProvider] = useState('standard');
  const [travelMode, setTravelMode] = useState('driving');
  
  const [route, setRoute] = useState({ coords: [], distance: 0, cumulativeDistance: 0, progress: 0, instructions: [], exists: false });
  const [simulation, setSimulation] = useState({ active: false });
  const [gps, setGps] = useState({ active: false });
  const [vehicle, setVehicle] = useState({ position: null, heading: 0 });
  const [speed, setSpeed] = useState(80);

  const [showMiniMap, setShowMiniMap] = useState(true);
  const [followMode, setFollowMode] = useState(false);  // 🆕 follow mode state

  // Auto-show minimap and follow mode when route becomes available
  useEffect(() => {
    if (route.exists) {
      setShowMiniMap(true);
      setFollowMode(true);  // 🆕 auto-enable follow when route is calculated
    }
  }, [route.exists]);

  const etaInfo = useMemo(() => {
    const etaHours = route.distance / speed;
    const etaMinutes = Math.round((etaHours - Math.floor(etaHours)) * 60);
    const totalHours = Math.floor(etaHours);
    const remainingDistance = route.distance * (1 - route.progress / 100);
    const remainingHours = remainingDistance / speed;
    const remainingMinutes = Math.round((remainingHours - Math.floor(remainingHours)) * 60);
    const remainingTotalHours = Math.floor(remainingHours);
    return { etaHours, etaMinutes, totalHours, remainingDistance, remainingHours, remainingMinutes, remainingTotalHours };
  }, [route.distance, speed, route.progress]);

  const coveredCoords = useMemo(() => {
    if (route.coords.length === 0) return [];
    if (route.progress <= 0) return [route.coords[0]];
    if (route.progress >= 100) return route.coords;

    // Convert progress percentage to a floating-point index along the array
    const totalSegments = route.coords.length - 1;
    const progressIndex = (route.progress / 100) * totalSegments;
    
    // Use Math.ceil to always include the segment the vehicle is currently on
    const endIndex = Math.ceil(progressIndex);
    
    // Return all coordinates up to and including the current segment end
    return route.coords.slice(0, endIndex + 1);
  }, [route.coords, route.progress]);


  // Debounced localStorage persistence
  useEffect(() => {
    const stateToPersist = {
      route: { coords: route.coords, distance: route.distance, cumulativeDistance: route.cumulativeDistance, progress: route.progress, instructions: route.instructions, exists: route.exists },
      gps: { active: gps.active },
      vehicle: { position: vehicle.position, heading: vehicle.heading },
      speed,
      travelMode
    };
    const timer = setTimeout(() => localStorage.setItem('gpsTrackingState', JSON.stringify(stateToPersist)), 300);
    return () => clearTimeout(timer);
  }, [route, gps, vehicle, speed, travelMode]);

  useEffect(() => {
    const savedState = localStorage.getItem('gpsTrackingState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        if (parsed.route?.exists && parsed.route.coords?.length) {
          setRoute({
            coords: parsed.route.coords,
            distance: parsed.route.distance,
            cumulativeDistance: parsed.route.cumulativeDistance,
            progress: parsed.route.progress,
            instructions: parsed.route.instructions,
            exists: parsed.route.exists
          });
        }
        if (parsed.gps) setGps({ active: parsed.gps.active });
        if (parsed.vehicle?.position) setVehicle({ position: parsed.vehicle.position, heading: parsed.vehicle.heading });
        if (parsed.speed) setSpeed(parsed.speed);
        if (parsed.travelMode) setTravelMode(parsed.travelMode);
      } catch (e) {
        console.error('Failed to restore saved state:', e);
      }
    }
  }, []);

  useEffect(() => {
    if (destinations.length > 0) {
      setCategories(['All', ...new Set(destinations.map(d => d.category).filter(Boolean))]);
      setRegions([...new Set(destinations.map(d => d.region).filter(Boolean))]);
    }
  }, [destinations]);

  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, []);

  const handleSelectDestination = useCallback((destination) => {
    setSearch({ location: [destination.latitude, destination.longitude], zoom: 13 });
    setSelectedDestination(destination);
    setPanels(prev => ({ ...prev, rightPanel: false }));
  }, []);

  const handleMarkerClick = useCallback((destination) => navigate(`/destinations/${destination.id}`), [navigate]);

  const resetFilters = useCallback(() => setFilters({ category: 'All', region: null }), []);

  const handleRouteCalculated = useCallback((routeData) => {
    setRoute({
      coords: routeData.coordinates,
      distance: routeData.distance,
      cumulativeDistance: routeData.distance,
      progress: 0,
      instructions: routeData.instructions || [],
      exists: true
    });
    setSimulation({ active: false });
    setVehicle({ position: routeData.coordinates[0], heading: 0 });
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setShowMiniMap(true);
    setFollowMode(true);  // 🆕 auto-follow when route calculated
  }, []);

  const handleProgressUpdate = useCallback((progress) => {
    setRoute(prev => ({ ...prev, progress: Math.min(100, Math.max(0, progress)) }));
  }, []);

  const handleClearRoute = useCallback(() => {
    setRoute({ coords: [], distance: 0, cumulativeDistance: 0, progress: 0, instructions: [], exists: false });
    setGps({ active: false });
    setVehicle({ position: null, heading: 0 });
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setSimulation({ active: false });
    setFollowMode(false);
    localStorage.removeItem('gpsTrackingState');
    localStorage.removeItem('gpsActive');
    localStorage.removeItem('lastGpsPosition');
    localStorage.removeItem('lastProgress');
  }, []);

  const toggleGpsTracking = useCallback(() => {
    if (!route.exists) {
      alert('Please calculate a route first');
      return;
    }
    const newState = !gps.active;
    setGps({ active: newState });
    localStorage.setItem('gpsActive', newState.toString());
    if (newState) setFollowMode(true);
  }, [route.exists, gps.active]);

  const handleVehiclePositionUpdate = useCallback((position, heading = 0) => {
    setVehicle({ position, heading });
  }, []);

  const handleTravelModeChange = useCallback((mode) => setTravelMode(mode), []);

  const SIMULATION_SPEED = 2;

  const startSimulation = useCallback(() => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setSimulation({ active: true });
    let startProgress = route.progress;
    let startTime = Date.now();
    const remainingDistance = route.distance * (1 - startProgress / 100);
    const estimatedDuration = (remainingDistance / speed) * 3600 * 1000 / SIMULATION_SPEED;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progressDelta = (elapsed / estimatedDuration) * (100 - startProgress);
      let newProgress = Math.min(100, startProgress + progressDelta);
      setRoute(prev => {
        if (prev.coords?.length) {
          const index = Math.floor((newProgress / 100) * prev.coords.length);
          const safeIndex = Math.min(index, prev.coords.length - 1);
          setVehicle(v => ({ ...v, position: prev.coords[safeIndex] }));
        }
        return { ...prev, progress: newProgress };
      });
      if (newProgress >= 100) {
        clearInterval(interval);
        simulationIntervalRef.current = null;
        setSimulation({ active: false });
        setRoute(prev => ({ ...prev, progress: 100 }));
        if (route.coords?.length) setVehicle(v => ({ ...v, position: route.coords[route.coords.length-1] }));
      }
    }, 100);
    simulationIntervalRef.current = interval;
    setFollowMode(true);
  }, [route.distance, route.progress, speed, route.coords]);

  const pauseSimulation = useCallback(() => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    simulationIntervalRef.current = null;
    setSimulation({ active: false });
  }, []);

  const resetSimulation = useCallback(() => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    simulationIntervalRef.current = null;
    setSimulation({ active: false });
    setRoute(prev => ({ ...prev, progress: 0 }));
    if (route.coords?.length) setVehicle(v => ({ ...v, position: route.coords[0] }));
  }, [route.coords]);

  const handleGetCurrentLocation = useCallback((coords) => {
    setSearch({ location: coords, zoom: 15 });
  }, []);

  const defaultCenter = [-1.2864, 36.8172];
  const defaultZoom = 6;

  const tileOptions = [
    { id: 'standard', name: 'Standard Map', icon: '🗺️' },
    { id: 'humanitarian', name: 'Humanitarian', icon: '🌍' },
    { id: 'voyager', name: 'Voyager', icon: '🚗' },
    { id: 'cycleMap', name: 'Cycle Map', icon: '🚲' },
  ];

  const tileProviders = {
    standard: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap' },
    humanitarian: { url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', attribution: '© OpenStreetMap' },
    voyager: { url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', attribution: '© CartoDB' },
    cycleMap: { url: 'https://{s}.tile.opencyclemap.org/cycle/{z}/{x}/{y}.png', attribution: '© OpenCycleMap' },
  };

  const getTileUrl = () => tileProviders[currentTileProvider]?.url || tileProviders.standard.url;
  const getTileAttribution = () => tileProviders[currentTileProvider]?.attribution || tileProviders.standard.attribution;

  return (
    <div style={{ height, width: '100%' }} className="relative rounded-lg shadow-lg">
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      
      {/* Floating controls */}
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-[1000] flex flex-col gap-3">
        <button onClick={() => setPanels(prev => ({ ...prev, routePanel: !prev.routePanel }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition ${panels.routePanel ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Plan Route"><FaCar className={`text-xl ${panels.routePanel ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        <button onClick={() => setPanels(prev => ({ ...prev, rightPanel: !prev.rightPanel }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition ${panels.rightPanel ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Search Destinations"><FaSearch className={`text-xl ${panels.rightPanel ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        <button onClick={() => setPanels(prev => ({ ...prev, tileSelector: !prev.tileSelector }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition ${panels.tileSelector ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Change Map Style"><FaLayerGroup className={`text-xl ${panels.tileSelector ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        
        {/* 🆕 Follow mode toggle */}
        {route.exists && (
          <button 
            onClick={() => setFollowMode(prev => !prev)} 
            className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition ${followMode ? 'bg-green-50 ring-2 ring-green-500' : ''}`}
            title={followMode ? "Disable follow mode" : "Enable follow mode"}
          >
            <FaCrosshairs className={`text-xl ${followMode ? 'text-green-600' : 'text-gray-700'}`} />
          </button>
        )}
        
        {/* Minimap toggle */}
        {route.exists && (
          <button 
            onClick={() => setShowMiniMap(prev => !prev)} 
            className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition ${showMiniMap ? 'bg-blue-50 ring-2 ring-blue-500' : ''}`}
            title={showMiniMap ? "Hide minimap" : "Show minimap"}
          >
            <FaMap className={`text-xl ${showMiniMap ? 'text-blue-600' : 'text-gray-700'}`} />
          </button>
        )}
      </div>
      
      <RouteNavigation
        showRoutePanel={panels.routePanel}
        setShowRoutePanel={(val) => setPanels(prev => ({ ...prev, routePanel: val }))}
        onRouteCalculated={handleRouteCalculated}
        onProgressUpdate={handleProgressUpdate}
        onClearRoute={handleClearRoute}
        currentSpeed={speed}
        onSpeedChange={setSpeed}
        isSimulating={simulation.active}
        setIsSimulating={(val) => setSimulation(prev => ({ ...prev, active: val }))}
        travelProgress={route.progress}
        routeExists={route.exists}
        onSimulationStart={startSimulation}
        onSimulationPause={pauseSimulation}
        onSimulationReset={resetSimulation}
        isGpsTracking={gps.active}
        onGpsTrackingToggle={toggleGpsTracking}
        onGetCurrentLocation={handleGetCurrentLocation}
        travelMode={travelMode}
        onTravelModeChange={handleTravelModeChange}
        totalDistance={route.distance}
        eta={etaInfo}
      />
      
      {/* Compass heading */}
      {vehicle.heading != null && route.exists && (
        <div className="absolute top-20 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg flex items-center gap-2">
          <FaCompass className="text-gray-700" />
          <span className="text-sm font-medium">{Math.round(vehicle.heading)}°</span>
        </div>
      )}
      
      {/* Route info panel */}
      {route.exists && route.coords.length > 0 && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white rounded-xl shadow-xl p-3 min-w-[220px]">
          <div className="flex items-center justify-between mb-2"><span className="text-xs font-semibold text-gray-500">ROUTE INFO</span><button onClick={handleClearRoute} className="text-gray-400 hover:text-gray-600"><FaTimes size={12} /></button></div>
          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaRuler className="mr-1 text-primary-500" size={12} /> Distance:</span><span className="font-medium">{route.distance.toFixed(1)} km</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaTachometerAlt className="mr-1 text-primary-500" size={12} /> Speed:</span><span className="font-medium">{speed} km/h</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaClock className="mr-1 text-primary-500" size={12} /> ETA:</span><span className="font-medium">{etaInfo.totalHours}h {etaInfo.etaMinutes}m</span></div>
            {route.progress > 0 && route.progress < 100 && (
              <>
                <div className="border-t my-1"></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Progress:</span><span className="font-medium text-primary-600">{route.progress.toFixed(0)}%</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Remaining:</span><span className="font-medium">{etaInfo.remainingTotalHours}h {etaInfo.remainingMinutes}m</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Distance Remaining:</span><span className="font-medium">{etaInfo.remainingDistance.toFixed(1)} km</span></div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1"><div className="bg-primary-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${route.progress}%` }}></div></div>
              </>
            )}
            {gps.active && <div className="border-t mt-2 pt-2"><div className="text-xs text-green-600 flex items-center gap-1"><FaLocationArrow className="animate-pulse" />GPS Active</div></div>}
          </div>
        </div>
      )}
      
      {panels.tileSelector && (
        <>
          <div className="fixed inset-0 z-[900]" onClick={() => setPanels(prev => ({ ...prev, tileSelector: false }))} />
          <div className="absolute right-16 top-1/2 transform -translate-y-1/2 -translate-x-2 z-[1000] bg-white rounded-xl shadow-xl p-2 min-w-[180px]">
            {tileOptions.map((option) => (
              <button key={option.id} onClick={() => { setCurrentTileProvider(option.id); setPanels(prev => ({ ...prev, tileSelector: false })); }} className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center space-x-2 ${currentTileProvider === option.id ? 'bg-primary-50 text-primary-600' : 'hover:bg-gray-50'}`}>
                <span>{option.icon}</span><span>{option.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
      
      {(filters.category !== 'All' || filters.region) && (
        <button onClick={resetFilters} className="absolute bottom-4 left-4 z-[1000] bg-primary-600 text-white shadow-lg rounded-full px-4 py-2 text-sm hover:bg-primary-700 transition">Reset Filters</button>
      )}
      
      <MapContainer center={search.location || center || defaultCenter} zoom={search.zoom || zoom || defaultZoom} style={{ height: '100%', width: '100%' }} zoomControl={true}>
        <TileLayer url={getTileUrl()} attribution={getTileAttribution()} />
        {search.location && <MapZoomToLocation center={search.location} zoom={search.zoom} />}
        
        {route.coords.length > 0 && <Polyline positions={route.coords} color="black" weight={6} opacity={0.8} />}
        {coveredCoords.length > 0 && <Polyline positions={coveredCoords} color="red" weight={6} opacity={0.9} />}
        
        {vehicle.position && route.exists && (
          <VehicleMarker 
            position={vehicle.position} 
            travelMode={travelMode}
            isMoving={(simulation.active || gps.active) && route.progress > 0 && route.progress < 100}
            heading={vehicle.heading}
          />
        )}
        
        {/* 🆕 Follow controller – keeps map centered on vehicle when enabled */}
        {vehicle.position && route.exists && (
          <MapFollowController position={vehicle.position} isFollowing={followMode} />
        )}
        
        {route.exists && (
          <GpsTracker
            routeCoords={route.coords}
            onProgressUpdate={handleProgressUpdate}
            onLocationUpdate={() => {}}
            isTracking={gps.active}
            cumulativeDistance={route.cumulativeDistance}
            onVehiclePositionUpdate={handleVehiclePositionUpdate}
            travelMode={travelMode}
          />
        )}
        
        {destinations.map((dest) => (
          <Marker key={dest.id} position={[dest.latitude, dest.longitude]} icon={createCustomMarker(dest)} eventHandlers={{ click: () => handleMarkerClick(dest) }}>
            <Popup>
              <div className="p-3 min-w-[260px] max-w-[300px]">
                {dest.images?.[0] && <img src={dest.images[0].url} alt={dest.name} className="w-full h-32 object-cover rounded-lg mb-3" />}
                <h3 className="font-bold text-lg text-gray-900 mb-1">{dest.name}</h3>
                <span className="inline-block px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs mb-2">{dest.category}</span>
                <p className="text-sm text-gray-600 mb-3 line-clamp-3">{dest.description}</p>
                <div className="text-xs text-gray-500 mb-3">📍 {dest.region || 'Kenya'}</div>
                <div className="flex space-x-2">
                  <button onClick={() => handleMarkerClick(dest)} className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-primary-700 transition">View Details</button>
                  <button onClick={() => window.open(`https://www.google.com/maps/dir//${dest.latitude},${dest.longitude}`, '_blank')} className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-200 transition">Directions</button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      <MiniMap 
        routeCoords={route.coords}
        coveredCoords={coveredCoords}
        vehiclePosition={vehicle.position}
        isVisible={showMiniMap && (route.exists || gps.active || simulation.active)}
        onToggle={() => setShowMiniMap(false)}
      />
      
      <RightSidePanel isOpen={panels.rightPanel} onClose={() => setPanels(prev => ({ ...prev, rightPanel: false }))} destinations={destinations} selectedDestination={selectedDestination} onSelectDestination={handleSelectDestination} categories={categories} regions={regions} selectedCategory={filters.category} selectedRegion={filters.region} onCategoryChange={(cat) => setFilters(prev => ({ ...prev, category: cat }))} onRegionChange={(region) => setFilters(prev => ({ ...prev, region }))} onResetFilters={resetFilters} />
    </div>
  );
};

const RightSidePanel = ({ isOpen, onClose, destinations, onSelectDestination, categories, regions, selectedCategory, selectedRegion, onCategoryChange, onRegionChange, onResetFilters }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDestinations, setFilteredDestinations] = useState(destinations);

  useEffect(() => {
    let filtered = [...destinations];
    if (searchTerm) filtered = filtered.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.description?.toLowerCase().includes(searchTerm.toLowerCase()));
    if (selectedCategory && selectedCategory !== 'All') filtered = filtered.filter(d => d.category === selectedCategory);
    if (selectedRegion) filtered = filtered.filter(d => d.region === selectedRegion);
    setFilteredDestinations(filtered);
  }, [destinations, searchTerm, selectedCategory, selectedRegion]);

  const handleSelect = (destination) => { onSelectDestination(destination); onClose(); };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-[900] md:hidden" onClick={onClose} />}
      <div className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white shadow-2xl z-[1000] transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        <div className="sticky top-0 bg-white border-b px-4 py-4 flex items-center justify-between"><h2 className="text-xl font-bold text-gray-900">Explore Kenya</h2><button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><FaTimes /></button></div>
        <div className="p-4 border-b"><div className="relative"><input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search destinations..." className="w-full px-4 py-3 pl-10 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500" /><FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" /></div></div>
        <div className="p-4 border-b">
          <div className="mb-4"><label className="text-sm font-medium text-gray-700 mb-2 block">Category</label><div className="flex flex-wrap gap-2">{categories.map((cat) => (<button key={cat} onClick={() => onCategoryChange(cat === selectedCategory ? 'All' : cat)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${selectedCategory === cat || (cat === 'All' && !selectedCategory) ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{cat}</button>))}</div></div>
          <div><label className="text-sm font-medium text-gray-700 mb-2 block">Region</label><div className="flex flex-wrap gap-2"><button onClick={() => onRegionChange(null)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${!selectedRegion ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>All</button>{regions.map((region) => (<button key={region} onClick={() => onRegionChange(region)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${selectedRegion === region ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{region}</button>))}</div></div>
          {(selectedCategory !== 'All' || selectedRegion || searchTerm) && <button onClick={onResetFilters} className="mt-3 text-sm text-primary-600 hover:text-primary-700">Clear all filters</button>}
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-sm text-gray-500 mb-3">{filteredDestinations.length} destinations found</div>
          <div className="space-y-3">{filteredDestinations.map((dest) => (<button key={dest.id} onClick={() => handleSelect(dest)} className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100"><div className="flex items-start space-x-3"><div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-lg flex-shrink-0">{dest.category === 'National Park' ? '🦁' : dest.category === 'Beach' ? '🏖️' : dest.category === 'Mountain' ? '⛰️' : '📍'}</div><div className="flex-1 min-w-0"><h3 className="font-medium text-gray-900 truncate">{dest.name}</h3><div className="flex items-center space-x-2 mt-1"><span className="text-xs text-primary-600">{dest.category}</span><span className="text-xs text-gray-400">•</span><span className="text-xs text-gray-500">{dest.region}</span></div><p className="text-xs text-gray-500 mt-1 line-clamp-2">{dest.description}</p></div><FaMapMarkerAlt className="text-primary-400 flex-shrink-0 mt-2" /></div></button>))}</div>
          {filteredDestinations.length === 0 && (<div className="text-center py-8"><p className="text-gray-500">No destinations found</p><p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p></div>)}
        </div>
      </div>
    </>
  );
};

const MapZoomToLocation = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && zoom && map) map.flyTo(center, zoom, { duration: 1.2, easeLinearity: 0.25 });
  }, [center, zoom, map]);
  return null;
};

const createCustomMarker = (destination) => {
  const categoryColors = { 'National Park': '#10b981', 'Beach': '#3b82f6', 'Mountain': '#8b5cf6', 'Cultural': '#f59e0b', 'default': '#ef4444' };
  const color = categoryColors[destination.category] || categoryColors.default;
  const categoryEmoji = { 'National Park': '🦁', 'Beach': '🏖️', 'Mountain': '⛰️', 'Cultural': '🏛️', 'default': '📍' };
  const emoji = categoryEmoji[destination.category] || categoryEmoji.default;
  const html = `<div style="position: relative; cursor: pointer;"><div style="background: linear-gradient(135deg, ${color}, ${color}cc); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 20px;">${emoji}</div><div style="position: absolute; top: 45px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); color: white; font-weight: 600; font-size: 11px; padding: 4px 10px; border-radius: 20px; white-space: nowrap; font-family: system-ui; border: 1px solid ${color}; pointer-events: none;">${destination.name.length > 20 ? destination.name.substring(0, 18) + '...' : destination.name}</div></div>`;
  return L.divIcon({ className: 'custom-marker', html, iconSize: [60, 85], iconAnchor: [30, 65], popupAnchor: [0, -60] });
};

export default MapView;