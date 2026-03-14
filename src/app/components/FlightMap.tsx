import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useState, useMemo } from "react";
import L from "leaflet";

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Function to create rotated plane icon
const createPlaneIcon = (rotation: number) => new L.DivIcon({
  html: `<div style="font-size: 28px; transform: rotate(${rotation}deg); transition: transform 0.1s ease;">✈️</div>`,
  className: 'plane-marker',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Airport coordinates mapping (IATA Code -> { lat, lng })
const AIRPORT_COORDINATES: Record<string, { lat: number; lng: number; name: string }> = {
  // USA
  ATL: { lat: 33.6407, lng: -84.4277, name: "Atlanta" },
  LAX: { lat: 33.9416, lng: -118.4085, name: "Los Angeles" },
  ORD: { lat: 41.9742, lng: -87.9073, name: "Chicago O'Hare" },
  DEN: { lat: 39.8561, lng: -104.6737, name: "Denver" },
  JFK: { lat: 40.6413, lng: -73.7781, name: "New York JFK" },
  SFO: { lat: 37.6213, lng: -122.3790, name: "San Francisco" },
  MIA: { lat: 25.7959, lng: -80.2870, name: "Miami" },
  SEA: { lat: 47.4502, lng: -122.3088, name: "Seattle" },
  MDW: { lat: 41.7868, lng: -87.7522, name: "Chicago Midway" },
  MCO: { lat: 28.4312, lng: -81.3081, name: "Orlando" },
  // Europe
  LHR: { lat: 51.4700, lng: -0.4543, name: "London Heathrow" },
  CDG: { lat: 49.0097, lng: 2.5479, name: "Paris CDG" },
  AMS: { lat: 52.3105, lng: 4.7683, name: "Amsterdam" },
  FRA: { lat: 50.0379, lng: 8.5622, name: "Frankfurt" },
  MAD: { lat: 40.4983, lng: -3.5676, name: "Madrid" },
  FCO: { lat: 41.8003, lng: 12.2389, name: "Rome" },
  MUC: { lat: 48.3537, lng: 11.7750, name: "Munich" },
  BCN: { lat: 41.2974, lng: 2.0833, name: "Barcelona" },
  IST: { lat: 41.2753, lng: 28.7519, name: "Istanbul" },
  // Asia
  PEK: { lat: 40.0799, lng: 116.6031, name: "Beijing Capital" },
  HND: { lat: 35.5494, lng: 139.7798, name: "Tokyo Haneda" },
  PVG: { lat: 31.1443, lng: 121.8083, name: "Shanghai Pudong" },
  SIN: { lat: 1.3644, lng: 103.9915, name: "Singapore" },
  ICN: { lat: 37.4602, lng: 126.4407, name: "Seoul Incheon" },
  DEL: { lat: 28.5562, lng: 77.1000, name: "Delhi" },
  HKG: { lat: 22.3080, lng: 113.9185, name: "Hong Kong" },
  BKK: { lat: 13.6900, lng: 100.7501, name: "Bangkok" },
  KUL: { lat: 2.7456, lng: 101.7099, name: "Kuala Lumpur" },
  CAN: { lat: 23.3924, lng: 113.2988, name: "Guangzhou" },
  CGK: { lat: -6.1256, lng: 106.6559, name: "Jakarta" },
  PKX: { lat: 39.5098, lng: 116.4105, name: "Beijing Daxing" },
  // Middle East
  DXB: { lat: 25.2532, lng: 55.3657, name: "Dubai" },
  DWC: { lat: 24.8960, lng: 55.1614, name: "Dubai Al Maktoum" },
  DOH: { lat: 25.2609, lng: 51.6138, name: "Doha" },
  // Americas (Other)
  YYZ: { lat: 43.6777, lng: -79.6248, name: "Toronto" },
  YVR: { lat: 49.1967, lng: -123.1815, name: "Vancouver" },
  MEX: { lat: 19.4361, lng: -99.0719, name: "Mexico City" },
  // Oceania
  SYD: { lat: -33.9399, lng: 151.1753, name: "Sydney" },
  // India
  COK: { lat: 10.1520, lng: 76.4019, name: "Cochin" },
  BOM: { lat: 19.0896, lng: 72.8656, name: "Mumbai" },
  BLR: { lat: 13.1986, lng: 77.7066, name: "Bangalore" },
  MAA: { lat: 12.9941, lng: 80.1709, name: "Chennai" },
};

interface RoutePoint {
  lat: number;
  lng: number;
  name?: string;
}

interface FlightMapProps {
  startAirport?: string;
  endAirport?: string;
  standbyAirport?: string;
  route?: RoutePoint[];
}

// Helper to extract airport code from various formats:
// "JFK", "JFK - New York", "New York (JFK)", "John F. Kennedy International Airport (JFK)"
function extractAirportCode(airportStr: string): string | null {
  if (!airportStr) return null;
  
  // Check if the string itself is a 3-letter code
  const trimmed = airportStr.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(trimmed)) {
    return trimmed;
  }
  
  // Extract code from parentheses: "New York (JFK)" or "Airport Name (JFK)"
  const parenMatch = airportStr.match(/\(([A-Z]{3})\)/i);
  if (parenMatch) {
    return parenMatch[1].toUpperCase();
  }
  
  // Extract code from start: "JFK - New York" or "JFK - City Name"
  const dashMatch = airportStr.match(/^([A-Z]{3})\s*-/i);
  if (dashMatch) {
    return dashMatch[1].toUpperCase();
  }
  
  // Try to find any 3-letter airport code in the string
  const anyMatch = airportStr.match(/\b([A-Z]{3})\b/i);
  if (anyMatch) {
    return anyMatch[1].toUpperCase();
  }
  
  return null;
}

export default function FlightMap({ 
  startAirport, 
  endAirport, 
  standbyAirport,
  route: customRoute 
}: FlightMapProps) {
  const [progress, setProgress] = useState(0); // 0 to 1 representing journey progress
  const [currentSegment, setCurrentSegment] = useState(0);

  // Build route from airport codes or use custom route
  const route: RoutePoint[] = useMemo(() => {
    if (customRoute) return customRoute;
    
    const points: RoutePoint[] = [];
    
    if (startAirport) {
      const code = extractAirportCode(startAirport);
      const start = code ? AIRPORT_COORDINATES[code] : null;
      if (start) points.push(start);
    }
    
    if (standbyAirport) {
      const code = extractAirportCode(standbyAirport);
      const standby = code ? AIRPORT_COORDINATES[code] : null;
      if (standby) points.push(standby);
    }
    
    if (endAirport) {
      const code = extractAirportCode(endAirport);
      const end = code ? AIRPORT_COORDINATES[code] : null;
      if (end) points.push(end);
    }
    
    return points;
  }, [startAirport, endAirport, standbyAirport, customRoute]);

  // Generate interpolated path with many points for smooth animation
  const interpolatedPath = useMemo(() => {
    if (route.length < 2) return [];
    
    const points: { lat: number; lng: number; segmentIndex: number }[] = [];
    const POINTS_PER_SEGMENT = 50; // More points = smoother animation
    
    for (let i = 0; i < route.length - 1; i++) {
      const start = route[i];
      const end = route[i + 1];
      
      for (let j = 0; j <= POINTS_PER_SEGMENT; j++) {
        const t = j / POINTS_PER_SEGMENT;
        points.push({
          lat: start.lat + (end.lat - start.lat) * t,
          lng: start.lng + (end.lng - start.lng) * t,
          segmentIndex: i
        });
      }
    }
    
    return points;
  }, [route]);

  // Calculate bearing/rotation for plane direction
  const calculateBearing = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
    const dLng = (to.lng - from.lng) * Math.PI / 180;
    const lat1 = from.lat * Math.PI / 180;
    const lat2 = to.lat * Math.PI / 180;
    
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    
    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    return (bearing + 360) % 360;
  };

  // Animate plane smoothly along path
  useEffect(() => {
    if (interpolatedPath.length < 2) return;

    const totalPoints = interpolatedPath.length;
    let currentIndex = 0;
    
    const interval = setInterval(() => {
      currentIndex++;
      if (currentIndex >= totalPoints) {
        currentIndex = 0;
      }
      setProgress(currentIndex / (totalPoints - 1));
      setCurrentSegment(interpolatedPath[currentIndex]?.segmentIndex || 0);
    }, 80); // ~12.5 updates per second for smooth animation

    return () => clearInterval(interval);
  }, [interpolatedPath]);

  // Get current plane position
  const currentPosition = useMemo(() => {
    if (interpolatedPath.length === 0) return null;
    const index = Math.floor(progress * (interpolatedPath.length - 1));
    return interpolatedPath[Math.min(index, interpolatedPath.length - 1)];
  }, [progress, interpolatedPath]);

  // Get plane rotation - look ahead several points for smoother direction
  const planeRotation = useMemo(() => {
    if (interpolatedPath.length < 2 || !currentPosition) return 0;
    const index = Math.floor(progress * (interpolatedPath.length - 1));
    
    // Look ahead 5 points for smoother direction calculation (helps at segment transitions)
    const lookAheadDistance = 5;
    const nextIndex = Math.min(index + lookAheadDistance, interpolatedPath.length - 1);
    
    if (index === nextIndex) {
      // At the end, use the last two points
      const bearing = calculateBearing(
        interpolatedPath[interpolatedPath.length - 2], 
        interpolatedPath[interpolatedPath.length - 1]
      );
      // ✈️ emoji points upper-right (~45° bearing), so subtract 45 to align nose with travel direction
      return bearing - 45;
    }
    
    const bearing = calculateBearing(interpolatedPath[index], interpolatedPath[nextIndex]);
    // ✈️ emoji points upper-right (~45° bearing), so subtract 45 to align nose with travel direction
    return bearing - 45;
  }, [progress, interpolatedPath, currentPosition]);

  // Calculate center of the route
  const getCenter = (): [number, number] => {
    if (route.length === 0) return [0, 0];
    const avgLat = route.reduce((sum, p) => sum + p.lat, 0) / route.length;
    const avgLng = route.reduce((sum, p) => sum + p.lng, 0) / route.length;
    return [avgLat, avgLng];
  };

  // Extract codes for debug display
  const startCode = startAirport ? extractAirportCode(startAirport) : null;
  const endCode = endAirport ? extractAirportCode(endAirport) : null;

  // If no valid route, show placeholder with debug info
  if (route.length < 2) {
    return (
      <div 
        className="h-80 w-full rounded-2xl flex flex-col items-center justify-center"
        style={{ backgroundColor: '#0B3D9110' }}
      >
        <p className="text-gray-500 mb-2">Flight route map unavailable</p>
        <p className="text-gray-400 text-sm">
          {startCode && !AIRPORT_COORDINATES[startCode] && `Airport "${startCode}" not found. `}
          {endCode && !AIRPORT_COORDINATES[endCode] && `Airport "${endCode}" not found.`}
          {!startCode && startAirport && `Could not extract code from "${startAirport}". `}
          {!endCode && endAirport && `Could not extract code from "${endAirport}".`}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg">
      <MapContainer
        center={getCenter()}
        zoom={3}
        style={{ height: "320px", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Flight path line */}
        <Polyline
          positions={route.map(p => [p.lat, p.lng])}
          color="#0B3D91"
          weight={3}
          opacity={0.8}
          dashArray="10, 10"
        />

        {/* Airport markers with labels */}
        {route.map((point, index) => (
          <Marker 
            key={index} 
            position={[point.lat, point.lng]}
          >
            <Popup>
              <strong>
                {index === 0 ? '🛫 Departure: ' : 
                 index === route.length - 1 ? '🛬 Arrival: ' : 
                 '🔄 Layover Stop: '}
              </strong>
              {point.name || `Stop ${index + 1}`}
            </Popup>
          </Marker>
        ))}

        {/* Smoothly animated plane marker */}
        {currentPosition && (
          <Marker
            position={[currentPosition.lat, currentPosition.lng]}
            icon={createPlaneIcon(planeRotation)}
          />
        )}
      </MapContainer>
      
      {/* Route legend with progress indicator */}
      <div className="bg-white px-4 py-3 border-t border-gray-100">
        <div className="flex items-center justify-center space-x-2 text-sm flex-wrap">
          {route.map((point, index) => {
            // Determine if this segment is active, completed, or upcoming
            const isCompleted = index < currentSegment || (index === currentSegment && progress > (index + 0.5) / (route.length - 1));
            const isActive = index === currentSegment;
            
            return (
              <div key={index} className="flex items-center">
                <div className="flex items-center">
                  <span 
                    className={`w-3 h-3 rounded-full mr-2 transition-all duration-300 ${
                      index === 0 ? 'bg-green-500' : 
                      index === route.length - 1 ? 'bg-red-500' : 
                      'bg-yellow-500'
                    }`}
                    style={{ 
                      boxShadow: isActive ? '0 0 8px currentColor' : 'none',
                      transform: isActive ? 'scale(1.3)' : 'scale(1)'
                    }}
                  />
                  <span 
                    className="font-semibold transition-colors duration-300"
                    style={{ 
                      color: isActive ? '#00C2FF' : isCompleted ? '#0B3D91' : '#9CA3AF'
                    }}
                  >
                    {point.name || `Stop ${index + 1}`}
                  </span>
                </div>
                {index < route.length - 1 && (
                  <div className="mx-2 flex items-center">
                    <div 
                      className="h-0.5 w-8 transition-all duration-300"
                      style={{ 
                        backgroundColor: isCompleted || (isActive && progress > (index + 0.5) / (route.length - 1)) 
                          ? '#0B3D91' 
                          : '#E5E7EB'
                      }}
                    />
                    <span className="text-gray-400 mx-1">→</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Journey progress bar */}
        <div className="mt-3 relative">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-100"
              style={{ 
                width: `${progress * 100}%`,
                background: 'linear-gradient(90deg, #00C2FF 0%, #0B3D91 100%)'
              }}
            />
          </div>
          <div className="flex justify-between mt-1 text-xs text-gray-500">
            <span>Departure</span>
            {route.length > 2 && <span className="text-yellow-600">Layover{route.length > 3 ? 's' : ''}</span>}
            <span>Arrival</span>
          </div>
        </div>
      </div>
    </div>
  );
}
