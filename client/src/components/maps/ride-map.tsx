import { useEffect, useRef } from "react";
import { MapPin, Navigation, Car } from "lucide-react";

interface Location {
  lat: number;
  lng: number;
}

interface Driver {
  id: string;
  currentLatitude: string;
  currentLongitude: string;
  vehicleType: string;
  rating: string;
}

interface RideMapProps {
  pickup?: Location | null;
  destination?: Location | null;
  drivers?: Driver[];
  currentLocation?: Location | null;
  rideRoute?: Location[];
}

export default function RideMap({ 
  pickup, 
  destination, 
  drivers = [], 
  currentLocation,
  rideRoute = [] 
}: RideMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  // Mock map implementation since we can't use Google Maps without API key
  // In production, this would integrate with Google Maps SDK
  useEffect(() => {
    // Mock map initialization
    console.log("Map initialized with:", { pickup, destination, drivers, currentLocation, rideRoute });
  }, [pickup, destination, drivers, currentLocation, rideRoute]);

  return (
    <div ref={mapRef} className="w-full h-full bg-gray-100 rounded-lg relative overflow-hidden">
      {/* Mock Map Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
        {/* Street pattern overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 300">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#666" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-10 space-y-2">
        <div className="bg-white rounded-lg shadow-md p-2">
          <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded">
            +
          </button>
        </div>
        <div className="bg-white rounded-lg shadow-md p-2">
          <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded">
            -
          </button>
        </div>
      </div>

      {/* Location Markers */}
      {pickup && (
        <div 
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          style={{ 
            left: '25%', 
            top: '30%' 
          }}
          data-testid="marker-pickup"
        >
          <div className="bg-secondary text-white rounded-full p-2 shadow-lg">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap">
            Pickup
          </div>
        </div>
      )}

      {destination && (
        <div 
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          style={{ 
            left: '75%', 
            top: '70%' 
          }}
          data-testid="marker-destination"
        >
          <div className="bg-red-500 text-white rounded-full p-2 shadow-lg">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap">
            Destination
          </div>
        </div>
      )}

      {/* Driver Markers */}
      {drivers.map((driver, index) => (
        <div 
          key={driver.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          style={{ 
            left: `${30 + index * 15}%`, 
            top: `${40 + index * 10}%` 
          }}
          data-testid={`marker-driver-${driver.id}`}
        >
          <div className="bg-primary text-white rounded-full p-2 shadow-lg animate-pulse">
            <Car className="h-3 w-3" />
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap">
            <div className="flex items-center space-x-1">
              <span>★{driver.rating}</span>
              <span className="capitalize">{driver.vehicleType}</span>
            </div>
          </div>
        </div>
      ))}

      {/* Current Location */}
      {currentLocation && (
        <div 
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          style={{ 
            left: '20%', 
            top: '25%' 
          }}
          data-testid="marker-current-location"
        >
          <div className="bg-blue-500 text-white rounded-full p-2 shadow-lg relative">
            <Navigation className="h-4 w-4" />
            <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-30"></div>
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap">
            You are here
          </div>
        </div>
      )}

      {/* Route Line */}
      {pickup && destination && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          <line
            x1="25%"
            y1="30%"
            x2="75%"
            y2="70%"
            stroke="#4F46E5"
            strokeWidth="3"
            strokeDasharray="5,5"
            className="animate-pulse"
            data-testid="route-line"
          />
        </svg>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-md p-3 text-xs space-y-2 max-w-xs">
        <h4 className="font-semibold text-gray-900">Map Legend</h4>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-secondary rounded-full"></div>
          <span>Pickup Location</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>Destination</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full"></div>
          <span>Available Drivers</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>Your Location</span>
        </div>
      </div>

      {/* No Google Maps Warning */}
      <div className="absolute top-4 left-4 bg-yellow-100 border border-yellow-300 rounded-lg p-3 text-xs text-yellow-800 max-w-xs">
        <p className="font-semibold">Demo Mode</p>
        <p>This is a map placeholder. In production, Google Maps will be integrated here.</p>
      </div>
    </div>
  );
}
