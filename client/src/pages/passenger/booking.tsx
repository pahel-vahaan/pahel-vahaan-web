import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/navbar";
import SosButton from "@/components/safety/sos-button";
import RideMap from "@/components/maps/ride-map";
import DriverCard from "@/components/driver/driver-card";
import { MapPin, Car, Clock, IndianRupee, Navigation } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Booking() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [pickupLocation, setPickupLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPickupLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          toast({
            title: "Location Error",
            description: "Please enable location services for better experience.",
            variant: "destructive",
          });
        }
      );
    }
  }, [toast]);

  // Fetch nearby drivers
  const { data: nearbyDrivers, isLoading: loadingDrivers } = useQuery({
    queryKey: ['/api/drivers/nearby', pickupLocation?.lat, pickupLocation?.lng, vehicleType],
    enabled: !!pickupLocation && !!vehicleType,
  });

  // Create ride mutation
  const createRideMutation = useMutation({
    mutationFn: async (rideData: any) => {
      const response = await apiRequest("POST", "/api/rides", rideData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Ride Requested",
        description: "Looking for nearby drivers...",
      });
    },
    onError: (error) => {
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  const handleBookRide = () => {
    if (!pickupLocation || !destinationLocation || !vehicleType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const rideData = {
      pickupLatitude: pickupLocation.lat.toString(),
      pickupLongitude: pickupLocation.lng.toString(),
      pickupAddress,
      destinationLatitude: destinationLocation.lat.toString(),
      destinationLongitude: destinationLocation.lng.toString(),
      destinationAddress,
      vehicleType,
    };

    createRideMutation.mutate(rideData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="text-page-title">Book a Ride</h1>
            <p className="text-gray-600">Find verified female drivers near you</p>
          </div>
          <SosButton />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Booking Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>Trip Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Pickup Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-green-500" />
                    <Input
                      placeholder="Enter pickup address"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="pl-10"
                      data-testid="input-pickup"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Destination</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-red-500" />
                    <Input
                      placeholder="Where to?"
                      value={destinationAddress}
                      onChange={(e) => setDestinationAddress(e.target.value)}
                      className="pl-10"
                      data-testid="input-destination"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Vehicle Type</label>
                  <Select value={vehicleType} onValueChange={setVehicleType}>
                    <SelectTrigger data-testid="select-vehicle-type">
                      <SelectValue placeholder="Choose ride type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bike">Bike - Quick & Affordable</SelectItem>
                      <SelectItem value="auto">Auto - Comfortable</SelectItem>
                      <SelectItem value="car">Car - Premium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleBookRide}
                  disabled={!pickupAddress || !destinationAddress || !vehicleType || createRideMutation.isPending}
                  className="w-full"
                  data-testid="button-book-ride"
                >
                  {createRideMutation.isPending ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <Car className="h-4 w-4 mr-2" />
                      Book Ride
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Fare Estimate */}
            {vehicleType && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <IndianRupee className="h-5 w-5 text-accent" />
                    <span>Fare Estimate</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Car className="h-6 w-6 text-primary" />
                      <div>
                        <p className="font-semibold capitalize">{vehicleType}</p>
                        <p className="text-sm text-gray-600 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          5-10 min away
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold" data-testid="text-fare-estimate">₹150-200</p>
                      <p className="text-xs text-gray-600">Estimated</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available Drivers */}
            {nearbyDrivers && nearbyDrivers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Navigation className="h-5 w-5 text-secondary" />
                    <span>Nearby Female Drivers</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {nearbyDrivers.slice(0, 3).map((driver: any, index: number) => (
                    <DriverCard key={driver.id} driver={driver} onSelect={() => {}} />
                  ))}
                  {loadingDrivers && (
                    <div className="text-center py-4">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                      <p className="text-sm text-gray-600 mt-2">Finding drivers...</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Map */}
          <div className="lg:sticky lg:top-8">
            <Card className="h-[600px]">
              <CardContent className="p-0 h-full">
                <RideMap
                  pickup={pickupLocation}
                  destination={destinationLocation}
                  drivers={nearbyDrivers || []}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
