import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MapPin, 
  Clock, 
  Car, 
  Phone, 
  MessageCircle, 
  Navigation, 
  AlertTriangle,
  CheckCircle,
  Star
} from "lucide-react";

interface TripData {
  id: string;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  pickupAddress: string;
  destinationAddress: string;
  estimatedDuration?: number;
  actualDuration?: number;
  estimatedFare?: string;
  actualFare?: string;
  driver?: {
    id: string;
    user?: {
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
    };
    vehicleType: string;
    vehicleModel?: string;
    vehicleNumber?: string;
    rating: string;
    currentLatitude?: string;
    currentLongitude?: string;
  };
  createdAt: string;
  startTime?: string;
  endTime?: string;
}

interface TripTrackerProps {
  trip: TripData;
  onCancel?: () => void;
  onRate?: () => void;
  onContactDriver?: () => void;
  onSos?: () => void;
}

export default function TripTracker({ 
  trip, 
  onCancel, 
  onRate, 
  onContactDriver,
  onSos 
}: TripTrackerProps) {
  const [progress, setProgress] = useState(0);
  const [eta, setEta] = useState<string>("");

  useEffect(() => {
    // Calculate progress based on trip status
    switch (trip.status) {
      case 'requested':
        setProgress(10);
        setEta("Finding driver...");
        break;
      case 'accepted':
        setProgress(30);
        setEta("Driver on the way");
        break;
      case 'in_progress':
        setProgress(70);
        setEta(`${trip.estimatedDuration || 15} min remaining`);
        break;
      case 'completed':
        setProgress(100);
        setEta("Trip completed");
        break;
      case 'cancelled':
        setProgress(0);
        setEta("Trip cancelled");
        break;
    }
  }, [trip.status, trip.estimatedDuration]);

  const getStatusBadge = () => {
    switch (trip.status) {
      case 'requested':
        return <Badge className="bg-yellow-500">Finding Driver</Badge>;
      case 'accepted':
        return <Badge className="bg-primary">Driver Assigned</Badge>;
      case 'in_progress':
        return <Badge className="bg-secondary">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-green-600">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getStatusIcon = () => {
    switch (trip.status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default:
        return <Car className="h-5 w-5 text-primary" />;
    }
  };

  const driverName = trip.driver?.user?.firstName 
    ? `${trip.driver.user.firstName} ${trip.driver.user.lastName || ''}`.trim()
    : 'Driver';

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            {getStatusIcon()}
            <span data-testid="text-trip-title">Trip Status</span>
          </CardTitle>
          {getStatusBadge()}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span data-testid="text-trip-eta">{eta}</span>
            <span data-testid="text-trip-progress">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Route Information */}
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="w-3 h-3 bg-secondary rounded-full mt-1.5"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-600">Pickup</p>
              <p className="font-medium" data-testid="text-pickup-address">
                {trip.pickupAddress}
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-3 h-3 bg-red-500 rounded-full mt-1.5"></div>
            <div className="flex-1">
              <p className="text-sm text-gray-600">Destination</p>
              <p className="font-medium" data-testid="text-destination-address">
                {trip.destinationAddress}
              </p>
            </div>
          </div>
        </div>

        {/* Driver Information */}
        {trip.driver && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={trip.driver.user?.profileImageUrl || ''} alt={driverName} />
                <AvatarFallback className="bg-primary text-white">
                  {driverName[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <p className="font-semibold" data-testid="text-driver-name">
                  {driverName}
                </p>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Star className="h-3 w-3 text-accent fill-current" />
                  <span data-testid="text-driver-rating">{trip.driver.rating}</span>
                  <span>•</span>
                  <span data-testid="text-vehicle-info">
                    {trip.driver.vehicleModel || trip.driver.vehicleType}
                  </span>
                </div>
              </div>
            </div>

            {trip.driver.vehicleNumber && (
              <div className="flex items-center space-x-2 text-sm">
                <Car className="h-4 w-4 text-gray-600" />
                <span data-testid="text-vehicle-number">{trip.driver.vehicleNumber}</span>
              </div>
            )}
          </div>
        )}

        {/* Trip Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Estimated Time</p>
            <p className="font-semibold" data-testid="text-estimated-duration">
              {trip.estimatedDuration ? `${trip.estimatedDuration} min` : 'Calculating...'}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Fare</p>
            <p className="font-semibold" data-testid="text-trip-fare">
              ₹{trip.actualFare || trip.estimatedFare || '---'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {/* Communication Buttons */}
          {trip.driver && (trip.status === 'accepted' || trip.status === 'in_progress') && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onContactDriver}
                data-testid="button-call-driver"
              >
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onContactDriver}
                data-testid="button-message-driver"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat
              </Button>
            </div>
          )}

          {/* Emergency Button */}
          {(trip.status === 'accepted' || trip.status === 'in_progress') && (
            <Button
              variant="destructive"
              className="w-full"
              onClick={onSos}
              data-testid="button-trip-sos"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Emergency SOS
            </Button>
          )}

          {/* Cancel Button */}
          {(trip.status === 'requested' || trip.status === 'accepted') && onCancel && (
            <Button
              variant="outline"
              className="w-full"
              onClick={onCancel}
              data-testid="button-cancel-trip"
            >
              Cancel Trip
            </Button>
          )}

          {/* Rating Button */}
          {trip.status === 'completed' && onRate && (
            <Button
              className="w-full"
              onClick={onRate}
              data-testid="button-rate-trip"
            >
              <Star className="h-4 w-4 mr-2" />
              Rate Your Experience
            </Button>
          )}

          {/* Navigation Button */}
          {trip.status === 'in_progress' && (
            <Button
              variant="outline"
              className="w-full"
              data-testid="button-navigate"
            >
              <Navigation className="h-4 w-4 mr-2" />
              Live Navigation
            </Button>
          )}
        </div>

        {/* Trip Timeline */}
        <div className="text-xs text-gray-600 space-y-1">
          <div className="flex items-center justify-between">
            <span>Trip requested</span>
            <span>{new Date(trip.createdAt).toLocaleTimeString()}</span>
          </div>
          {trip.startTime && (
            <div className="flex items-center justify-between">
              <span>Trip started</span>
              <span>{new Date(trip.startTime).toLocaleTimeString()}</span>
            </div>
          )}
          {trip.endTime && (
            <div className="flex items-center justify-between">
              <span>Trip completed</span>
              <span>{new Date(trip.endTime).toLocaleTimeString()}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
