import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/navbar";
import { useQuery } from "@tanstack/react-query";
import { 
  MapPin, 
  Clock, 
  IndianRupee, 
  Star, 
  Car,
  Calendar,
  Navigation
} from "lucide-react";
import { format } from "date-fns";

export default function RideHistory() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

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

  const { data: rides, isLoading: ridesLoading } = useQuery({
    queryKey: ['/api/rides/user/history'],
    enabled: !!user,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-secondary">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      case 'in_progress':
        return <Badge className="bg-accent">In Progress</Badge>;
      case 'accepted':
        return <Badge className="bg-primary">Accepted</Badge>;
      default:
        return <Badge variant="outline">Requested</Badge>;
    }
  };

  const getVehicleIcon = (type: string) => {
    return <Car className="h-4 w-4" />;
  };

  if (isLoading || ridesLoading) {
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
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900" data-testid="text-page-title">Ride History</h1>
          <p className="text-gray-600">View all your past and current trips</p>
        </div>

        {!rides || rides.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Navigation className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No rides yet</h3>
              <p className="text-gray-600 mb-6">When you book your first ride, it will appear here.</p>
              <Button data-testid="button-book-first-ride">
                <Car className="h-4 w-4 mr-2" />
                Book Your First Ride
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rides.map((ride: any) => (
              <Card key={ride.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        {getVehicleIcon(ride.vehicleType)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold capitalize" data-testid={`text-vehicle-${ride.id}`}>
                            {ride.vehicleType}
                          </span>
                          {getStatusBadge(ride.status)}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-3 w-3 mr-1" />
                          <span data-testid={`text-date-${ride.id}`}>
                            {format(new Date(ride.createdAt), 'MMM dd, yyyy • hh:mm a')}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {ride.actualFare && (
                        <div className="flex items-center text-lg font-bold" data-testid={`text-fare-${ride.id}`}>
                          <IndianRupee className="h-4 w-4" />
                          {ride.actualFare}
                        </div>
                      )}
                      {ride.estimatedFare && !ride.actualFare && (
                        <div className="flex items-center text-lg font-bold text-gray-600" data-testid={`text-estimate-${ride.id}`}>
                          <IndianRupee className="h-4 w-4" />
                          {ride.estimatedFare}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Route Information */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-3 h-3 bg-secondary rounded-full mt-1"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Pickup</p>
                        <p className="font-medium" data-testid={`text-pickup-${ride.id}`}>
                          {ride.pickupAddress}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full mt-1"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Destination</p>
                        <p className="font-medium" data-testid={`text-destination-${ride.id}`}>
                          {ride.destinationAddress}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Trip Details */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      {ride.distance && (
                        <div className="flex items-center">
                          <Navigation className="h-3 w-3 mr-1" />
                          <span data-testid={`text-distance-${ride.id}`}>{ride.distance} km</span>
                        </div>
                      )}
                      {ride.actualDuration && (
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          <span data-testid={`text-duration-${ride.id}`}>{ride.actualDuration} min</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {ride.status === 'completed' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          data-testid={`button-rate-${ride.id}`}
                        >
                          <Star className="h-3 w-3 mr-1" />
                          Rate Driver
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        data-testid={`button-details-${ride.id}`}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
