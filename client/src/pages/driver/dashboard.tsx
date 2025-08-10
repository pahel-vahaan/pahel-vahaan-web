import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/navbar";
import SosButton from "@/components/safety/sos-button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Car, 
  Clock, 
  IndianRupee, 
  MapPin, 
  Star, 
  TrendingUp,
  Navigation,
  User,
  Calendar,
  AlertTriangle
} from "lucide-react";

export default function DriverDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(false);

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

  // Get driver profile
  const { data: driverProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/driver/profile'],
    enabled: !!user,
  });

  // Get driver ride history
  const { data: rides, isLoading: ridesLoading } = useQuery({
    queryKey: ['/api/rides/driver/history'],
    enabled: !!user,
  });

  // Update online status
  const updateStatusMutation = useMutation({
    mutationFn: async (status: boolean) => {
      const response = await apiRequest("POST", "/api/driver/status", { isOnline: status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/driver/profile'] });
      toast({
        title: isOnline ? "You're now offline" : "You're now online",
        description: isOnline ? "You won't receive ride requests" : "You can now receive ride requests",
      });
    },
    onError: (error) => {
      toast({
        title: "Status Update Failed",
        description: error.message,
        variant: "destructive",
      });
      // Revert the switch
      setIsOnline(!isOnline);
    },
  });

  // Accept ride mutation
  const acceptRideMutation = useMutation({
    mutationFn: async (rideId: string) => {
      const response = await apiRequest("POST", `/api/rides/${rideId}/accept`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rides/driver/history'] });
      toast({
        title: "Ride Accepted",
        description: "Navigate to the pickup location",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Accept Ride",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (checked: boolean) => {
    setIsOnline(checked);
    updateStatusMutation.mutate(checked);
  };

  const handleAcceptRide = (rideId: string) => {
    acceptRideMutation.mutate(rideId);
  };

  if (isLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  if (!driverProfile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Driver Profile Not Found</h3>
              <p className="text-gray-600 mb-6">Please complete your driver registration first.</p>
              <Button data-testid="button-register-driver">
                Complete Registration
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const completedRides = rides?.filter((ride: any) => ride.status === 'completed') || [];
  const totalEarnings = completedRides.reduce((sum: number, ride: any) => sum + parseFloat(ride.actualFare || 0), 0);
  const pendingRides = rides?.filter((ride: any) => ride.status === 'requested') || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="text-page-title">Driver Dashboard</h1>
            <p className="text-gray-600">Manage your rides and earnings</p>
          </div>
          <SosButton />
        </div>

        {/* Status & Profile Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-primary/10 p-3 rounded-full">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold" data-testid="text-driver-name">
                    {user.firstName} {user.lastName}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <Car className="h-4 w-4 mr-1" />
                      {driverProfile.vehicleModel} • {driverProfile.vehicleNumber}
                    </span>
                    <span className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-accent" />
                      {driverProfile.rating}/5 ({driverProfile.totalRides} rides)
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                  <Switch
                    checked={isOnline}
                    onCheckedChange={handleStatusChange}
                    disabled={updateStatusMutation.isPending}
                    data-testid="switch-online-status"
                  />
                </div>
                <Badge className={isOnline ? 'bg-secondary' : 'bg-gray-500'}>
                  {isOnline ? 'Available' : 'Unavailable'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Earnings</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-todays-earnings">₹{totalEarnings.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                +12% from yesterday
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Rides</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-rides">{driverProfile.totalRides}</div>
              <p className="text-xs text-muted-foreground">
                Lifetime completed
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent" data-testid="text-rating">{driverProfile.rating}/5</div>
              <p className="text-xs text-muted-foreground">
                Passenger satisfaction
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="text-pending-rides">{pendingRides.length}</div>
              <p className="text-xs text-muted-foreground">
                Waiting for acceptance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Ride Requests */}
        {pendingRides.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-accent" />
                <span>New Ride Requests</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingRides.map((ride: any) => (
                <div key={ride.id} className="border border-gray-200 rounded-lg p-4 bg-accent/5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Car className="h-4 w-4 text-primary" />
                        <span className="font-semibold capitalize">{ride.vehicleType} Ride</span>
                        <Badge className="bg-accent">New Request</Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-secondary rounded-full mt-1.5"></div>
                          <span data-testid={`text-pickup-${ride.id}`}>{ride.pickupAddress}</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5"></div>
                          <span data-testid={`text-destination-${ride.id}`}>{ride.destinationAddress}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center text-lg font-bold mb-2">
                        <IndianRupee className="h-4 w-4" />
                        <span data-testid={`text-fare-${ride.id}`}>{ride.estimatedFare}</span>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => handleAcceptRide(ride.id)}
                        disabled={acceptRideMutation.isPending}
                        data-testid={`button-accept-${ride.id}`}
                      >
                        Accept Ride
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Recent Rides */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Navigation className="h-5 w-5 text-secondary" />
              <span>Recent Rides</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ridesLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                <p className="text-sm text-gray-600 mt-2">Loading rides...</p>
              </div>
            ) : rides && rides.length > 0 ? (
              <div className="space-y-4">
                {rides.slice(0, 5).map((ride: any) => (
                  <div key={ride.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <Car className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium" data-testid={`text-ride-${ride.id}`}>
                          {ride.pickupAddress.split(',')[0]} → {ride.destinationAddress.split(',')[0]}
                        </p>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(ride.createdAt).toLocaleDateString()}</span>
                          <Badge variant="outline" className="text-xs">
                            {ride.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {ride.actualFare && (
                        <div className="flex items-center font-semibold">
                          <IndianRupee className="h-4 w-4" />
                          <span>{ride.actualFare}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">
                <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p>No rides yet. Go online to start receiving requests!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
