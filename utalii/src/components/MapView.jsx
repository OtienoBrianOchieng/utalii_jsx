// src/components/MapView.jsx
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap, Polyline } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import debounce from 'lodash.debounce';
import { 
  FaSearch, FaTimes, FaMapMarkerAlt, FaFilter, FaArrowLeft, FaArrowRight, FaFlagCheckered,
  FaRoad, FaLocationArrow, FaCompass, FaTachometerAlt, 
  FaClock, FaRuler, FaPlay, FaPause, FaRedo, FaCar,
  FaRoute, FaDirections, FaInfoCircle, FaCity,
  FaWalking, FaBicycle, FaBus, FaTrain, FaLayerGroup, FaVolumeUp, FaVolumeMute,
  FaMap, FaCrosshairs, FaArrowsAlt, FaExpandArrowsAlt
} from 'react-icons/fa';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ==================== TOAST NOTIFICATION ====================
const ToastNotification = ({ message, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => onClose(), 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);
  if (!isVisible) return null;
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[10000] bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-down">
      <div className="flex items-center gap-2"><FaInfoCircle className="text-blue-400" /><span className="text-sm font-medium">{message}</span></div>
      <button onClick={onClose} className="text-gray-400 hover:text-white"><FaTimes size={12} /></button>
    </div>
  );
};
const toastStyles = `
  @keyframes slideDown { from { opacity: 0; transform: translate(-50%, -100%); } to { opacity: 1; transform: translate(-50%, 0); } }
  .animate-slide-down { animation: slideDown 0.3s ease-out; }
`;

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

const pointToSegmentDistance = (px, py, ax, ay, bx, by) => {
  const abx = bx - ax;
  const aby = by - ay;
  const t = ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1);
  if (t < 0) return Math.hypot(px - ax, py - ay);
  if (t > 1) return Math.hypot(px - bx, py - by);
  const projX = ax + t * abx;
  const projY = ay + t * aby;
  return Math.hypot(px - projX, py - projY);
};

const projectPointOnSegment = (px, py, ax, ay, bx, by) => {
  const abx = bx - ax;
  const aby = by - ay;
  const t = ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1);
  return Math.min(1, Math.max(0, t));
};

const getVehicleRoutePosition = (vehiclePos, routeCoords, cumulativeDistances) => {
  if (!vehiclePos || routeCoords.length < 2) return { index: 0, fraction: 0, travelledDistance: 0 };
  let bestSeg = 0;
  let bestDist = Infinity;
  for (let i = 0; i < routeCoords.length - 1; i++) {
    const a = routeCoords[i];
    const b = routeCoords[i+1];
    const dist = pointToSegmentDistance(vehiclePos[0], vehiclePos[1], a[0], a[1], b[0], b[1]);
    if (dist < bestDist) {
      bestDist = dist;
      bestSeg = i;
    }
  }
  const p1 = routeCoords[bestSeg];
  const p2 = routeCoords[bestSeg+1];
  const fraction = projectPointOnSegment(vehiclePos[0], vehiclePos[1], p1[0], p1[1], p2[0], p2[1]);
  let travelledDistance = cumulativeDistances[bestSeg];
  const segDist = cumulativeDistances[bestSeg+1] - cumulativeDistances[bestSeg];
  travelledDistance += segDist * fraction;
  return { index: bestSeg, fraction, travelledDistance };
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
      html: `<div style="background: ${config.color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 20px; animation: ${animation}; transform: ${rotation}; transition: all 0.3s ease;">${config.icon}</div>`,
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
        const distance = calculateDistance(prevPos.lat, prevPos.lng, position[0], position[1]);
        if (distance > 0.1) map.flyTo(position, 14, { duration: 1 });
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

// ==================== MAP FOLLOW CONTROLLER ====================
const MapFollowController = ({ position, isFollowing }) => {
  const map = useMap();

  useEffect(() => {
    if (isFollowing && position) {
      map.panTo(position, { animate: true, duration: 0.5 });
      setTimeout(() => {
        map.invalidateSize();
      }, 50);
    }
  }, [position, isFollowing, map]);

  return null;
};

// ==================== GPS TRACKER ====================
const GpsTracker = ({ routeCoords, cumulativeDistances, onVehiclePositionUpdate, isTracking }) => {
  const map = useMap();
  const watchIdRef = useRef(null);
  const locationMarkerRef = useRef(null);
  const lastLocationRef = useRef(null);
  const MOVEMENT_THRESHOLD = 0.005;
  const MAX_JUMP_THRESHOLD = 2;
  const isMountedRef = useRef(true);

  const findClosestPoint = useCallback((lat, lng) => {
    if (!routeCoords?.length || !cumulativeDistances?.length) return null;
    let bestSeg = 0;
    let bestDist = Infinity;
    for (let i = 0; i < routeCoords.length - 1; i++) {
      const a = routeCoords[i];
      const b = routeCoords[i+1];
      const dist = pointToSegmentDistance(lat, lng, a[0], a[1], b[0], b[1]);
      if (dist < bestDist) {
        bestDist = dist;
        bestSeg = i;
      }
    }
    if (bestDist > 0.05) return null;
    const p1 = routeCoords[bestSeg];
    const p2 = routeCoords[bestSeg+1];
    const fraction = projectPointOnSegment(lat, lng, p1[0], p1[1], p2[0], p2[1]);
    const travelled = cumulativeDistances[bestSeg] + (cumulativeDistances[bestSeg+1] - cumulativeDistances[bestSeg]) * fraction;
    return { position: [lat, lng], travelledDistance: travelled };
  }, [routeCoords, cumulativeDistances]);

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
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    lastLocationRef.current = null;
    const id = navigator.geolocation.watchPosition(
      (position) => {
        if (!isMountedRef.current) return;
        const { latitude, longitude, heading } = position.coords;
        if (lastLocationRef.current) {
          const movedDistance = calculateDistance(lastLocationRef.current[0], lastLocationRef.current[1], latitude, longitude);
          if (movedDistance < MOVEMENT_THRESHOLD) return;
          if (movedDistance > MAX_JUMP_THRESHOLD) return;
        }
        lastLocationRef.current = [latitude, longitude];
        localStorage.setItem('lastGpsPosition', JSON.stringify({ lat: latitude, lng: longitude, heading: heading || 0, timestamp: Date.now() }));
        const snapped = findClosestPoint(latitude, longitude);
        if (snapped) onVehiclePositionUpdate(snapped.position, heading || 0);
        updateVehicleMarker(latitude, longitude);
      },
      (error) => console.error('GPS error:', error),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    );
    watchIdRef.current = id;
    return true;
  }, [findClosestPoint, onVehiclePositionUpdate, updateVehicleMarker]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    if (locationMarkerRef.current && map) map.removeLayer(locationMarkerRef.current);
    watchIdRef.current = null;
    locationMarkerRef.current = null;
    lastLocationRef.current = null;
  }, [map]);

  useEffect(() => {
    isMountedRef.current = true;
    const savedGpsActive = localStorage.getItem('gpsActive');
    if (savedGpsActive === 'true' && !watchIdRef.current && routeCoords?.length > 0) startTracking();
    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, [routeCoords, startTracking]);

  useEffect(() => {
    if (isTracking && routeCoords?.length > 0) {
      if (!watchIdRef.current) startTracking();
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
  onRouteCalculated, onClearRoute, showRoutePanel, setShowRoutePanel,
  currentSpeed, onSpeedChange, isSimulating, setIsSimulating,
  travelProgress, routeExists, onSimulationStart, onSimulationPause, onSimulationReset,
  isGpsTracking, onGpsTrackingToggle, onGetCurrentLocation,
  travelMode, onTravelModeChange, totalDistance, eta, onZoomToRoute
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
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`, { headers: { 'User-Agent': 'KenyaExplorer/1.0' } });
      const data = await response.json();
      if (data && data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), name: data[0].display_name };
      return null;
    } catch { return null; }
  }, []);

  const debouncedGeocode = useCallback(debounce(async (value, setter) => {
    const coords = await geocodeAddress(value);
    if (coords) setter([coords.lat, coords.lng]);
  }, 500), [geocodeAddress]);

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
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        setOriginCoords([latitude, longitude]);
        onGetCurrentLocation([latitude, longitude]);
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18`, { headers: { 'User-Agent': 'KenyaExplorer/1.0' } });
          const data = await response.json();
          if (data && data.address) {
            const addr = data.address;
            const components = [];
            if (addr.road) components.push(addr.road);
            if (addr.neighbourhood) components.push(addr.neighbourhood);
            if (addr.suburb) components.push(addr.suburb);
            if (addr.city || addr.town || addr.village) components.push(addr.city || addr.town || addr.village);
            setOrigin(components.length ? components.join(', ') : data.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          } else setOrigin(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch { setOrigin(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`); }
      }, (error) => alert('Unable to get your location.'), { enableHighAccuracy: true, timeout: 10000 });
    } else alert('Geolocation not supported');
  }, [onGetCurrentLocation]);

  const formatInstruction = (rawInstruction) => {
    if (!rawInstruction) return 'Continue';
    return rawInstruction
      .replace('Head', '🚗 Head')
      .replace('Turn left', '⬅️ Turn left')
      .replace('Turn right', '➡️ Turn right')
      .replace('Continue', '🔄 Continue straight')
      .replace('Arrive', '🏁 Arrive');
  };

  const calculateRoute = useCallback(async () => {
    if (!originCoords || !destinationCoords) {
      alert('Please set both origin and destination');
      return;
    }
    setLoading(true);
    const [originLat, originLng] = originCoords;
    const [destLat, destLng] = destinationCoords;

    const useDirectRoute = () => {
      console.log('Using direct straight‑line route');
      const coordinates = [];
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        coordinates.push([originLat + (destLat - originLat) * f, originLng + (destLng - originLng) * f]);
      }
      const distanceKm = calculateDistance(originLat, originLng, destLat, destLng);
      const durationMinutes = (distanceKm / (speed || 80)) * 60;
      const instructions = [
        { id: 1, instruction: '🚗 Start from origin', distance: 0, duration: 0, name: 'Start' },
        { id: 2, instruction: '🏁 Arrive at destination', distance: distanceKm, duration: durationMinutes, name: 'Finish' }
      ];
      setRouteInstructions(instructions);
      setRouteSummary({ distance: distanceKm, duration: durationMinutes, origin, destination });
      onRouteCalculated({ coordinates, distance: distanceKm, duration: durationMinutes, instructions });
      setShowDirections(true);
      if (voiceEnabled && speechSynthRef.current) speechSynthRef.current.speak(`Direct route. ${distanceKm.toFixed(1)} km, ${Math.floor(durationMinutes)} min.`);
      setLoading(false);
    };

    const processResponse = (data) => {
      if (!data || data.code !== 'Ok' || !data.routes?.length) return false;
      const route = data.routes[0];
      const coordinates = route.geometry.coordinates.map(c => [c[1], c[0]]);
      const distanceKm = route.distance / 1000;
      const durationMinutes = route.duration / 60;
      const instructions = [];
      let stepCounter = 1;
      for (const leg of route.legs || []) {
        for (const step of leg.steps || []) {
          if (step.maneuver) {
            const rawInstruction = step.maneuver.instruction;
            instructions.push({
              id: stepCounter++,
              instruction: formatInstruction(rawInstruction),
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
      if (voiceEnabled && speechSynthRef.current) speechSynthRef.current.speak(`Route calculated. ${distanceKm.toFixed(1)} km, ${Math.floor(durationMinutes)} min.`);
      return true;
    };

    const directServers = ['https://router.project-osrm.org', 'https://routing.openstreetmap.de'];
    let success = false;
    for (const server of directServers) {
      if (success) break;
      try {
        const url = `${server}/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
        console.log(`Trying direct server: ${server}`);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (processResponse(data)) success = true;
      } catch (err) {
        console.warn(`Direct server ${server} failed:`, err.message);
      }
    }

    if (!success) {
      const proxies = [
        'https://thingproxy.freeboard.io/fetch/',
        'https://corsproxy.io/?',
        'https://api.allorigins.win/raw?url='
      ];
      for (const proxy of proxies) {
        if (success) break;
        try {
          const targetUrl = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;
          const proxyUrl = proxy + encodeURIComponent(targetUrl);
          console.log(`Trying CORS proxy: ${proxy}`);
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);
          const response = await fetch(proxyUrl, { signal: controller.signal });
          clearTimeout(timeoutId);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          if (processResponse(data)) success = true;
        } catch (err) {
          console.warn(`CORS proxy ${proxy} failed:`, err.message);
        }
      }
    }

    if (!success) useDirectRoute();
    else setLoading(false);
  }, [originCoords, destinationCoords, origin, destination, onRouteCalculated, voiceEnabled, speed]);

  const handleSpeedChange = useCallback((newSpeed) => {
    setSpeed(newSpeed);
    onSpeedChange(newSpeed);
  }, [onSpeedChange]);

  const handleTravelModeChange = useCallback((mode) => {
    setLocalTravelMode(mode);
    onTravelModeChange(mode);
    setSpeed(travelModes[mode].defaultSpeed);
    onSpeedChange(travelModes[mode].defaultSpeed);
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
            <button onClick={getCurrentLocation} className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"><FaLocationArrow className="text-primary-600" /></button>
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
        {routeExists && (
          <button onClick={onZoomToRoute} className="mt-3 w-full bg-purple-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-purple-700 flex items-center justify-center gap-2"><FaExpandArrowsAlt />Fit Route to Screen</button>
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

// ==================== DRAGGABLE MINIMAP ====================
const DraggableMiniMap = ({ routeCoords, coveredCoords, vehiclePosition, isVisible, onToggle }) => {
  const [position, setPosition] = useState({ x: 20, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const minimapRef = useRef(null);

  const hasRoute = routeCoords && routeCoords.length > 0;
  const safePosition = vehiclePosition || (hasRoute ? routeCoords[0] : null);

  const bounds = useMemo(() => {
    if (!hasRoute) return null;
    const lats = routeCoords.map(c => c[0]);
    const lngs = routeCoords.map(c => c[1]);
    return L.latLngBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]]);
  }, [routeCoords]);

  const handleMouseDown = useCallback((e) => {
    if (e.target.closest('.minimap-drag-handle')) {
      setIsDragging(true);
      const rect = minimapRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      e.preventDefault();
    }
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (isDragging) {
      let newX = e.clientX - dragOffset.x;
      let newY = e.clientY - dragOffset.y;
      newX = Math.min(window.innerWidth - (minimapRef.current?.offsetWidth || 200), Math.max(0, newX));
      newY = Math.min(window.innerHeight - (minimapRef.current?.offsetHeight || 150), Math.max(0, newY));
      setPosition({ x: newX, y: newY });
    }
  }, [isDragging, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (!isVisible) return null;

  return (
    <div
      ref={minimapRef}
      className="fixed z-[2000] bg-white rounded-xl shadow-2xl overflow-hidden border-2 border-gray-200"
      style={{ left: `${position.x}px`, top: `${position.y}px`, width: '200px', height: '150px', cursor: isDragging ? 'grabbing' : 'default' }}
    >
      <div className="minimap-drag-handle absolute top-0 left-0 right-0 h-6 bg-gray-100 cursor-grab flex items-center justify-between px-2 z-[2001] border-b" onMouseDown={handleMouseDown}>
        <span className="text-xs font-medium text-gray-600">Mini Map</span>
        <button onClick={onToggle} className="text-gray-400 hover:text-gray-600" title="Hide minimap"><FaTimes size={12} /></button>
      </div>
      <div style={{ marginTop: '24px', height: 'calc(100% - 24px)' }}>
        <MapContainer key={coveredCoords.length} center={bounds ? bounds.getCenter() : [0,0]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false} dragging={true} touchZoom={true} scrollWheelZoom={false} doubleClickZoom={false} boxZoom={false} keyboard={false} attributionControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {bounds && <MiniMapBounds bounds={bounds} />}
          {hasRoute && (
            <>
              <Polyline positions={routeCoords} color="black" weight={4} opacity={0.6} />
              <Polyline positions={coveredCoords} color="red" weight={4} opacity={0.9} />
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
    </div>
  );
};

const MiniMapBounds = ({ bounds }) => {
  const map = useMap();
  useEffect(() => { if (bounds && bounds.isValid()) map.fitBounds(bounds, { padding: [10, 10], animate: false }); }, [bounds, map]);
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
  
  const [route, setRoute] = useState({ coords: [], cumulativeDistances: [], distance: 0, instructions: [], exists: false });
  const [simulation, setSimulation] = useState({ active: false });
  const [gps, setGps] = useState({ active: false });
  const [vehicle, setVehicle] = useState({ position: null, heading: 0 });
  const [speed, setSpeed] = useState(80);

  const [showMiniMap, setShowMiniMap] = useState(true);
  const [followMode, setFollowMode] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState({ message: '', visible: false });

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  // Track the exact travelled distance for simulation (in km)
  const travelledDistanceRef = useRef(0);
  const endAnnouncedRef = useRef(false);
  const startAnnouncedRef = useRef(false);
  const voiceUnlockedRef = useRef(false);

  // ==================== DYNAMIC TOWN DETECTION (FROM OSRM STEPS) ====================
  // Store dynamically extracted towns with their positions along the route
  const [dynamicTowns, setDynamicTowns] = useState([]);
  const triggeredTownsRef = useRef(new Set());

  // Extract place names from OSRM step instructions
  const extractTownFromInstruction = (instruction, stepName) => {
    // Common patterns: "Turn left onto Nairobi-Narok Road" -> "Narok"
    // Also "at Ngong", "towards Kisii", etc.
    let town = null;
    
    // Pattern 1: "onto X Road" -> X (often contains town name)
    const ontoMatch = instruction.match(/onto\s+([A-Za-z\s\-]+?)(?:\s+Road|\s+Street|\s+Avenue|$)/i);
    if (ontoMatch) {
      town = ontoMatch[1].trim().split('-').pop(); // e.g., "Nairobi-Narok" -> "Narok"
    }
    
    // Pattern 2: "at X" (e.g., "at Ngong")
    if (!town) {
      const atMatch = instruction.match(/at\s+([A-Za-z\s]+?)(?:,|\s+turn|\s+continue|$)/i);
      if (atMatch) town = atMatch[1].trim();
    }
    
    // Pattern 3: "towards X"
    if (!town) {
      const towardsMatch = instruction.match(/towards\s+([A-Za-z\s]+?)(?:,|\s+turn|\s+continue|$)/i);
      if (towardsMatch) town = towardsMatch[1].trim();
    }
    
    // Pattern 4: use the step name if it's a common road name that contains a town
    if (!town && stepName) {
      const roadParts = stepName.split(/\s+/);
      for (const part of roadParts) {
        if (part.length > 3 && /[A-Z][a-z]/.test(part)) {
          town = part;
          break;
        }
      }
    }
    
    // Clean up town name (remove punctuation, extra spaces)
    if (town) {
      town = town.replace(/[^\w\s-]/g, '').trim();
      if (town.length > 2 && town.length < 30) return town;
    }
    return null;
  };

  // Process route instructions to build list of towns along the route
  const buildDynamicTowns = useCallback((instructions, routeCoords, cumulativeDistances) => {
    if (!instructions || !routeCoords.length) return [];
    
    const townsMap = new Map(); // town name -> { position, distance }
    
    for (let idx = 0; idx < instructions.length; idx++) {
      const step = instructions[idx];
      const instructionText = step.instruction;
      const stepName = step.name;
      
      const townName = extractTownFromInstruction(instructionText, stepName);
      if (townName && !townsMap.has(townName)) {
        // Approximate the town position as the start of this step (or midpoint)
        // Find the corresponding point on route using cumulative distance
        const stepStartDistance = cumulativeDistances[Math.floor((idx / instructions.length) * cumulativeDistances.length)] || 0;
        // Find closest coordinate to that distance
        let bestIdx = 0;
        for (let i = 0; i < cumulativeDistances.length; i++) {
          if (Math.abs(cumulativeDistances[i] - stepStartDistance) < Math.abs(cumulativeDistances[bestIdx] - stepStartDistance)) {
            bestIdx = i;
          }
        }
        const position = routeCoords[Math.min(bestIdx, routeCoords.length - 1)];
        townsMap.set(townName, { name: townName, position, distance: stepStartDistance });
      }
    }
    
    // Convert to array and sort by distance along route
    const towns = Array.from(townsMap.values());
    towns.sort((a, b) => a.distance - b.distance);
    return towns;
  }, []);

  // Unlock speech synthesis on first user gesture
  useEffect(() => {
    const unlockVoice = () => {
      if (!voiceUnlockedRef.current && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('');
        utterance.volume = 0;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
        voiceUnlockedRef.current = true;
        console.log('Voice synthesis unlocked');
        document.removeEventListener('click', unlockVoice);
        document.removeEventListener('touchstart', unlockVoice);
      }
    };
    document.addEventListener('click', unlockVoice);
    document.addEventListener('touchstart', unlockVoice);
    return () => {
      document.removeEventListener('click', unlockVoice);
      document.removeEventListener('touchstart', unlockVoice);
    };
  }, []);

  const speakMessage = useCallback((message) => {
    if ('speechSynthesis' in window && voiceUnlockedRef.current) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const announceTown = useCallback((currentTown, nextTown, remainingKm) => {
    const message = `You are approaching ${currentTown}. Next milestone: ${nextTown}. ${remainingKm.toFixed(1)} kilometers remaining.`;
    showToast(message);
    speakMessage(message);
  }, [showToast, speakMessage]);

  const announceStart = useCallback((startTown, nextTown) => {
    const message = `You are starting at ${startTown}. Your next milestone is ${nextTown}. Safe journey!`;
    showToast(message);
    speakMessage(message);
  }, [showToast, speakMessage]);

  const announceEnd = useCallback(() => {
    const message = "You have arrived at your destination. Safe journey!";
    showToast(message);
    speakMessage(message);
  }, [showToast, speakMessage]);

  // Build dynamic towns when route is calculated
  useEffect(() => {
    if (route.exists && route.instructions.length > 0 && route.coords.length > 0) {
      const towns = buildDynamicTowns(route.instructions, route.coords, route.cumulativeDistances);
      setDynamicTowns(towns);
      triggeredTownsRef.current.clear();
    }
  }, [route.exists, route.instructions, route.coords, route.cumulativeDistances, buildDynamicTowns]);

  // Detect start of journey (first town)
  useEffect(() => {
    if (route.exists && dynamicTowns.length > 0 && vehicle.position && !startAnnouncedRef.current) {
      const firstTown = dynamicTowns[0];
      const nextTown = dynamicTowns.length > 1 ? dynamicTowns[1].name : "your destination";
      announceStart(firstTown.name, nextTown);
      startAnnouncedRef.current = true;
    }
  }, [route.exists, dynamicTowns, vehicle.position, announceStart]);

  // Detect end of journey
  useEffect(() => {
    if (route.exists && route.distance > 0 && travelledDistanceRef.current >= route.distance - 0.1 && !endAnnouncedRef.current) {
      announceEnd();
      endAnnouncedRef.current = true;
    }
  }, [travelledDistanceRef.current, route.distance, route.exists, announceEnd]);

  // Reset announcement flags on new route
  useEffect(() => {
    if (route.exists) {
      endAnnouncedRef.current = false;
      startAnnouncedRef.current = false;
    }
  }, [route.exists]);

  // Detect proximity to dynamic towns
  useEffect(() => {
    if (!vehicle.position || !dynamicTowns.length) return;
    const [lat, lng] = vehicle.position;
    const THRESHOLD_KM = 2;
    const { travelledDistance } = getVehicleRoutePosition(vehicle.position, route.coords, route.cumulativeDistances);
    
    for (let idx = 0; idx < dynamicTowns.length; idx++) {
      const town = dynamicTowns[idx];
      if (triggeredTownsRef.current.has(town.name)) continue;
      const distToTown = calculateDistance(lat, lng, town.position[0], town.position[1]);
      const passed = (town.distance - travelledDistance) < -3; // more than 3 km behind
      if (distToTown <= THRESHOLD_KM && !passed) {
        triggeredTownsRef.current.add(town.name);
        const nextTown = dynamicTowns[idx + 1];
        let remainingKm = 0;
        if (nextTown) {
          remainingKm = calculateDistance(lat, lng, nextTown.position[0], nextTown.position[1]);
        } else {
          remainingKm = calculateDistance(lat, lng, route.coords[route.coords.length-1][0], route.coords[route.coords.length-1][1]);
        }
        announceTown(town.name, nextTown ? nextTown.name : "your destination", remainingKm);
        break;
      }
    }
  }, [vehicle.position, dynamicTowns, route.coords, route.cumulativeDistances, announceTown]);

  // ==================== END DYNAMIC TOWN DETECTION ====================

  // Zoom to full route helper
  const zoomToRoute = useCallback(() => {
    if (route.coords.length === 0) return;
    const lats = route.coords.map(c => c[0]);
    const lngs = route.coords.map(c => c[1]);
    const bounds = L.latLngBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]]);
    const mapElement = document.querySelector('.leaflet-container');
    if (mapElement && mapElement._leaflet_map) {
      mapElement._leaflet_map.fitBounds(bounds, { padding: [50, 50] });
      setTimeout(() => {
        mapElement._leaflet_map.invalidateSize();
      }, 100);
    }
  }, [route.coords]);

  useEffect(() => {
    if (route.exists) {
      setShowMiniMap(true);
      setFollowMode(true);
    }
  }, [route.exists]);

  // Global map invalidateSize on moveend
  useEffect(() => {
    const mapElement = document.querySelector('.leaflet-container');
    if (mapElement && mapElement._leaflet_map) {
      const map = mapElement._leaflet_map;
      const onMoveEnd = () => {
        map.invalidateSize();
      };
      map.on('moveend', onMoveEnd);
      return () => {
        map.off('moveend', onMoveEnd);
      };
    }
  }, []);

  // Debounced invalidateSize when vehicle position changes
  const debouncedInvalidate = useCallback(
    debounce(() => {
      const mapElement = document.querySelector('.leaflet-container');
      if (mapElement && mapElement._leaflet_map) {
        mapElement._leaflet_map.invalidateSize();
      }
    }, 100),
    []
  );

  useEffect(() => {
    if (vehicle.position) {
      debouncedInvalidate();
      if (route.exists && route.cumulativeDistances.length > 0) {
        const { travelledDistance } = getVehicleRoutePosition(vehicle.position, route.coords, route.cumulativeDistances);
        travelledDistanceRef.current = travelledDistance;
      }
    }
  }, [vehicle.position, route.exists, route.coords, route.cumulativeDistances, debouncedInvalidate]);

  const coveredCoords = useMemo(() => {
    if (!route.exists || !vehicle.position || route.coords.length === 0) return [];
    const { index, fraction } = getVehicleRoutePosition(vehicle.position, route.coords, route.cumulativeDistances);
    const fullSegments = route.coords.slice(0, index + 1);
    if (index >= route.coords.length - 1) return fullSegments;
    const p1 = route.coords[index];
    const p2 = route.coords[index + 1];
    const exactPoint = [p1[0] + (p2[0] - p1[0]) * fraction, p1[1] + (p2[1] - p1[1]) * fraction];
    return [...fullSegments, exactPoint];
  }, [route.coords, route.cumulativeDistances, vehicle.position, route.exists]);

  const progressPercent = useMemo(() => {
    if (!route.exists || route.cumulativeDistances.length < 2 || !vehicle.position) return 0;
    const total = route.cumulativeDistances[route.cumulativeDistances.length - 1];
    const { travelledDistance } = getVehicleRoutePosition(vehicle.position, route.coords, route.cumulativeDistances);
    return (travelledDistance / total) * 100;
  }, [route, vehicle.position]);

  const etaInfo = useMemo(() => {
    const remainingDistance = route.distance * (1 - progressPercent / 100);
    const remainingHours = remainingDistance / speed;
    const remainingMinutes = Math.round((remainingHours - Math.floor(remainingHours)) * 60);
    const totalHours = Math.floor(remainingHours);
    return { remainingDistance, remainingHours, remainingMinutes, totalHours, etaMinutes: remainingMinutes };
  }, [route.distance, speed, progressPercent]);

  useEffect(() => {
    const stateToPersist = {
      route: { coords: route.coords, cumulativeDistances: route.cumulativeDistances, distance: route.distance, instructions: route.instructions, exists: route.exists },
      gps: { active: gps.active },
      vehicle: { position: vehicle.position, heading: vehicle.heading },
      speed,
      travelMode,
      simulationDistance: travelledDistanceRef.current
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
            cumulativeDistances: parsed.route.cumulativeDistances || [],
            distance: parsed.route.distance,
            instructions: parsed.route.instructions,
            exists: parsed.route.exists
          });
          if (parsed.simulationDistance) {
            travelledDistanceRef.current = parsed.simulationDistance;
          }
        }
        if (parsed.gps) setGps({ active: parsed.gps.active });
        if (parsed.vehicle?.position) setVehicle({ position: parsed.vehicle.position, heading: parsed.vehicle.heading });
        if (parsed.speed) setSpeed(parsed.speed);
        if (parsed.travelMode) setTravelMode(parsed.travelMode);
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    if (destinations.length) {
      setCategories(['All', ...new Set(destinations.map(d => d.category).filter(Boolean))]);
      setRegions([...new Set(destinations.map(d => d.region).filter(Boolean))]);
    }
  }, [destinations]);

  useEffect(() => () => { if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current); }, []);

  const handleSelectDestination = useCallback((destination) => { setSearch({ location: [destination.latitude, destination.longitude], zoom: 13 }); setSelectedDestination(destination); setPanels(prev => ({ ...prev, rightPanel: false })); }, []);
  const handleMarkerClick = useCallback((destination) => navigate(`/destinations/${destination.id}`), [navigate]);
  const resetFilters = useCallback(() => setFilters({ category: 'All', region: null }), []);

  const handleRouteCalculated = useCallback((routeData) => {
    const cumDist = [0];
    for (let i = 1; i < routeData.coordinates.length; i++) {
      const prev = routeData.coordinates[i-1];
      const curr = routeData.coordinates[i];
      cumDist.push(cumDist[i-1] + calculateDistance(prev[0], prev[1], curr[0], curr[1]));
    }
    setRoute({ coords: routeData.coordinates, cumulativeDistances: cumDist, distance: routeData.distance, instructions: routeData.instructions || [], exists: true });
    setSimulation({ active: false });
    setVehicle({ position: routeData.coordinates[0], heading: 0 });
    travelledDistanceRef.current = 0;
    triggeredTownsRef.current.clear();
    endAnnouncedRef.current = false;
    startAnnouncedRef.current = false;
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setShowMiniMap(true);
    setFollowMode(true);
    setTimeout(() => zoomToRoute(), 100);
  }, [zoomToRoute]);

  const handleClearRoute = useCallback(() => {
    setRoute({ coords: [], cumulativeDistances: [], distance: 0, instructions: [], exists: false });
    setGps({ active: false });
    setVehicle({ position: null, heading: 0 });
    travelledDistanceRef.current = 0;
    triggeredTownsRef.current.clear();
    endAnnouncedRef.current = false;
    startAnnouncedRef.current = false;
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setSimulation({ active: false });
    setFollowMode(false);
    localStorage.removeItem('gpsTrackingState');
    localStorage.removeItem('gpsActive');
    localStorage.removeItem('lastGpsPosition');
    localStorage.removeItem('lastProgress');
  }, []);

  const toggleGpsTracking = useCallback(() => {
    if (!route.exists) { alert('Please calculate a route first'); return; }
    const newState = !gps.active;
    setGps({ active: newState });
    localStorage.setItem('gpsActive', newState.toString());
    if (newState) setFollowMode(true);
  }, [route.exists, gps.active]);

  const handleVehiclePositionUpdate = useCallback((position, heading = 0) => { setVehicle({ position, heading }); }, []);
  const handleTravelModeChange = useCallback((mode) => setTravelMode(mode), []);

  const SIMULATION_SPEED = 12;
  const startSimulation = useCallback(() => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setSimulation({ active: true });
    
    const startDistance = travelledDistanceRef.current;
    const totalDistance = route.distance;
    const remainingDistance = totalDistance - startDistance;
    if (remainingDistance <= 0) return;
    
    const estimatedDuration = (remainingDistance / speed) * 3600 * 1000 / SIMULATION_SPEED;
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      let newDistance = Math.min(totalDistance, startDistance + (elapsed / estimatedDuration) * remainingDistance);
      
      const cumDist = route.cumulativeDistances;
      if (!cumDist.length) return;
      
      let i = 0;
      while (i < cumDist.length - 1 && cumDist[i + 1] < newDistance) {
        i++;
      }
      const segStartDist = cumDist[i];
      const segEndDist = cumDist[i + 1];
      const t = (newDistance - segStartDist) / (segEndDist - segStartDist);
      const p1 = route.coords[i];
      const p2 = route.coords[i + 1];
      const newPos = [
        p1[0] + (p2[0] - p1[0]) * t,
        p1[1] + (p2[1] - p1[1]) * t
      ];
      setVehicle({ position: newPos, heading: 0 });
      travelledDistanceRef.current = newDistance;
      
      if (newDistance >= totalDistance - 0.001) {
        clearInterval(interval);
        simulationIntervalRef.current = null;
        setSimulation({ active: false });
        setVehicle({ position: route.coords[route.coords.length - 1], heading: 0 });
      }
    }, 200);
    simulationIntervalRef.current = interval;
    setFollowMode(true);
  }, [route.distance, route.coords, route.cumulativeDistances, speed]);

  const pauseSimulation = useCallback(() => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setSimulation({ active: false });
  }, []);

  const resetSimulation = useCallback(() => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    simulationIntervalRef.current = null;
    setSimulation({ active: false });
    travelledDistanceRef.current = 0;
    if (route.coords?.length) setVehicle({ position: route.coords[0], heading: 0 });
  }, [route.coords]);

  const handleGetCurrentLocation = useCallback((coords) => setSearch({ location: coords, zoom: 15 }), []);

  const tileOptions = [{ id: 'standard', name: 'Standard Map', icon: '🗺️' }, { id: 'humanitarian', name: 'Humanitarian', icon: '🌍' }, { id: 'voyager', name: 'Voyager', icon: '🚗' }, { id: 'cycleMap', name: 'Cycle Map', icon: '🚲' }];
  const tileProviders = { standard: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap' }, humanitarian: { url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', attribution: '© OpenStreetMap' }, voyager: { url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', attribution: '© CartoDB' }, cycleMap: { url: 'https://{s}.tile.opencyclemap.org/cycle/{z}/{x}/{y}.png', attribution: '© OpenCycleMap' } };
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
        @media (max-width: 640px) {
          .floating-button { width: 40px !important; height: 40px !important; padding: 10px !important; }
          .floating-button svg { font-size: 18px !important; }
        }
        ${toastStyles}
      `}</style>
      
      <ToastNotification message={toast.message} isVisible={toast.visible} onClose={hideToast} />
      
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-[1000] flex flex-col gap-3">
        <button onClick={() => setPanels(prev => ({ ...prev, routePanel: !prev.routePanel }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition floating-button ${panels.routePanel ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Plan Route"><FaCar className={`text-xl ${panels.routePanel ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        <button onClick={() => setPanels(prev => ({ ...prev, rightPanel: !prev.rightPanel }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition floating-button ${panels.rightPanel ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Search Destinations"><FaSearch className={`text-xl ${panels.rightPanel ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        <button onClick={() => setPanels(prev => ({ ...prev, tileSelector: !prev.tileSelector }))} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition floating-button ${panels.tileSelector ? 'bg-primary-50 ring-2 ring-primary-500' : ''}`} title="Change Map Style"><FaLayerGroup className={`text-xl ${panels.tileSelector ? 'text-primary-600' : 'text-gray-700'}`} /></button>
        {route.exists && (
          <button onClick={() => setFollowMode(prev => !prev)} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition floating-button ${followMode ? 'bg-green-50 ring-2 ring-green-500' : ''}`} title={followMode ? "Disable follow mode" : "Enable follow mode"}>
            <FaCrosshairs className={`text-xl ${followMode ? 'text-green-600' : 'text-gray-700'}`} />
          </button>
        )}
        {route.exists && (
          <button onClick={() => setShowMiniMap(prev => !prev)} className={`bg-white shadow-xl rounded-full p-3 hover:bg-gray-100 transition floating-button ${showMiniMap ? 'bg-blue-50 ring-2 ring-blue-500' : ''}`} title={showMiniMap ? "Hide minimap" : "Show minimap"}>
            <FaMap className={`text-xl ${showMiniMap ? 'text-blue-600' : 'text-gray-700'}`} />
          </button>
        )}
      </div>
      
      <RouteNavigation
        showRoutePanel={panels.routePanel}
        setShowRoutePanel={(val) => setPanels(prev => ({ ...prev, routePanel: val }))}
        onRouteCalculated={handleRouteCalculated}
        onClearRoute={handleClearRoute}
        currentSpeed={speed}
        onSpeedChange={setSpeed}
        isSimulating={simulation.active}
        setIsSimulating={(val) => setSimulation(prev => ({ ...prev, active: val }))}
        travelProgress={progressPercent}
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
        onZoomToRoute={zoomToRoute}
      />
      
      {vehicle.heading != null && route.exists && (
        <div className="absolute top-20 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg flex items-center gap-2">
          <FaCompass className="text-gray-700" />
          <span className="text-sm font-medium">{Math.round(vehicle.heading)}°</span>
        </div>
      )}
      
      {route.exists && route.coords.length > 0 && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white rounded-xl shadow-xl p-3 min-w-[220px]">
          <div className="flex items-center justify-between mb-2"><span className="text-xs font-semibold text-gray-500">ROUTE INFO</span><button onClick={handleClearRoute} className="text-gray-400 hover:text-gray-600"><FaTimes size={12} /></button></div>
          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaRuler className="mr-1 text-primary-500" size={12} /> Distance:</span><span className="font-medium">{route.distance.toFixed(1)} km</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaTachometerAlt className="mr-1 text-primary-500" size={12} /> Speed:</span><span className="font-medium">{speed} km/h</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-600 flex items-center"><FaClock className="mr-1 text-primary-500" size={12} /> ETA:</span><span className="font-medium">{etaInfo.totalHours}h {etaInfo.etaMinutes}m</span></div>
            {progressPercent > 0 && progressPercent < 100 && (
              <>
                <div className="border-t my-1"></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Progress:</span><span className="font-medium text-primary-600">{progressPercent.toFixed(0)}%</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Remaining:</span><span className="font-medium">{etaInfo.totalHours}h {etaInfo.remainingMinutes}m</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">Distance Remaining:</span><span className="font-medium">{etaInfo.remainingDistance.toFixed(1)} km</span></div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1"><div className="bg-primary-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }}></div></div>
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
      
      <MapContainer center={search.location || center || [-1.2864, 36.8172]} zoom={search.zoom || zoom || 6} style={{ height: '100%', width: '100%' }} zoomControl={true}>
        <TileLayer url={getTileUrl()} attribution={getTileAttribution()} />
        {search.location && <MapZoomToLocation center={search.location} zoom={search.zoom} />}
        
        {/* Only black route line on main map – red line removed */}
        {route.coords.length > 0 && <Polyline key={JSON.stringify(route.coords)} positions={route.coords} color="black" weight={6} opacity={0.8} />}
        
        {vehicle.position && route.exists && (
          <VehicleMarker 
            position={vehicle.position} 
            travelMode={travelMode}
            isMoving={(simulation.active || gps.active) && progressPercent > 0 && progressPercent < 100}
            heading={vehicle.heading}
          />
        )}
        
        {vehicle.position && route.exists && (
          <MapFollowController position={vehicle.position} isFollowing={followMode} />
        )}
        
        {route.exists && (
          <GpsTracker
            routeCoords={route.coords}
            cumulativeDistances={route.cumulativeDistances}
            onVehiclePositionUpdate={handleVehiclePositionUpdate}
            isTracking={gps.active}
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
      
      <DraggableMiniMap 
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
  useEffect(() => { if (center && zoom && map) map.flyTo(center, zoom, { duration: 1.2, easeLinearity: 0.25 }); }, [center, zoom, map]);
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