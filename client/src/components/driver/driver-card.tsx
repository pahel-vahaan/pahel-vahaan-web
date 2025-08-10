import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  Car, 
  Clock, 
  MapPin, 
  Shield,
  Phone,
  MessageCircle
} from "lucide-react";

interface Driver {
  id: string;
  userId: string;
  vehicleType: string;
  vehicleModel?: string;
  vehicleNumber?: string;
  rating: string;
  totalRides: number;
  currentLatitude?: string;
  currentLongitude?: string;
  isOnline: boolean;
  isVerified: boolean;
  user?: {
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface DriverCardProps {
  driver: Driver;
  onSelect?: (driver: Driver) => void;
  showSelectButton?: boolean;
  estimatedTime?: string;
  estimatedFare?: string;
  compact?: boolean;
}

export default function DriverCard({ 
  driver, 
  onSelect, 
  showSelectButton = true,
  estimatedTime = "5-10 min",
  estimatedFare,
  compact = false
}: DriverCardProps) {
  const driverName = driver.user?.firstName 
    ? `${driver.user.firstName} ${driver.user.lastName || ''}`.trim()
    : `Driver ${driver.id.slice(0, 8)}`;

  const handleSelect = () => {
    if (onSelect) {
      onSelect(driver);
    }
  };

  const handleCall = () => {
    // In production, this would initiate a masked call
    console.log("Calling driver:", driver.id);
  };

  const handleMessage = () => {
    // In production, this would open the chat interface
    console.log("Messaging driver:", driver.id);
  };

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={driver.user?.profileImageUrl || ''} alt={driverName} />
                <AvatarFallback className="bg-primary text-white">
                  {driverName[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center space-x-2">
                  <p className="font-semibold" data-testid={`text-driver-name-${driver.id}`}>
                    {driverName}
                  </p>
                  {driver.isVerified && (
                    <Shield className="h-4 w-4 text-secondary" />
                  )}
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Star className="h-3 w-3 text-accent fill-current" />
                  <span data-testid={`text-driver-rating-${driver.id}`}>
                    {driver.rating} ({driver.totalRides} rides)
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-gray-600" data-testid={`text-estimated-time-${driver.id}`}>
                {estimatedTime}
              </p>
              <p className="font-semibold capitalize" data-testid={`text-vehicle-type-${driver.id}`}>
                {driver.vehicleType}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={driver.user?.profileImageUrl || ''} alt={driverName} />
              <AvatarFallback className="bg-primary text-white">
                {driverName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-lg" data-testid={`text-driver-name-${driver.id}`}>
                  {driverName}
                </h3>
                {driver.isVerified && (
                  <Badge className="bg-secondary text-xs">
                    <Shield className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-accent fill-current" />
                  <span data-testid={`text-driver-rating-${driver.id}`}>
                    {driver.rating} ({driver.totalRides} rides)
                  </span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span data-testid={`text-estimated-time-${driver.id}`}>{estimatedTime}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            {estimatedFare && (
              <p className="text-xl font-bold" data-testid={`text-estimated-fare-${driver.id}`}>
                ₹{estimatedFare}
              </p>
            )}
            <Badge 
              className={driver.isOnline ? 'bg-secondary' : 'bg-gray-500'}
              data-testid={`badge-status-${driver.id}`}
            >
              {driver.isOnline ? 'Available' : 'Offline'}
            </Badge>
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
          <Car className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="font-medium capitalize" data-testid={`text-vehicle-model-${driver.id}`}>
                {driver.vehicleModel || `${driver.vehicleType} Vehicle`}
              </span>
              <span className="text-sm text-gray-600" data-testid={`text-vehicle-number-${driver.id}`}>
                {driver.vehicleNumber || 'Vehicle Details'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          {showSelectButton && onSelect && (
            <Button 
              onClick={handleSelect}
              className="flex-1"
              data-testid={`button-select-driver-${driver.id}`}
            >
              <Car className="h-4 w-4 mr-2" />
              Select Driver
            </Button>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleCall}
            data-testid={`button-call-driver-${driver.id}`}
          >
            <Phone className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleMessage}
            data-testid={`button-message-driver-${driver.id}`}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-600">
          <div className="flex items-center justify-between">
            <span>Women-only ride service</span>
            <div className="flex items-center space-x-1">
              <MapPin className="h-3 w-3" />
              <span>2.5 km away</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
