import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, Phone, MapPin, Users } from "lucide-react";

export default function SosButton() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isActivating, setIsActivating] = useState(false);

  const sosAlertMutation = useMutation({
    mutationFn: async (alertData: any) => {
      const response = await apiRequest("POST", "/api/sos", alertData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Emergency Alert Activated",
        description: "Emergency contacts and authorities have been notified with your location.",
        variant: "destructive",
      });
      setIsActivating(false);
    },
    onError: (error) => {
      toast({
        title: "SOS Alert Failed",
        description: "Unable to send emergency alert. Please call emergency services directly.",
        variant: "destructive",
      });
      setIsActivating(false);
    },
  });

  const handleSosActivation = () => {
    setIsActivating(true);
    
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const alertData = {
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
            rideId: null, // Will be null if not in a ride
          };
          sosAlertMutation.mutate(alertData);
        },
        (error) => {
          console.error("Location error:", error);
          // Send SOS without location if location fails
          const alertData = {
            latitude: "0",
            longitude: "0",
            rideId: null,
          };
          sosAlertMutation.mutate(alertData);
        }
      );
    } else {
      // Send SOS without location if geolocation is not available
      const alertData = {
        latitude: "0",
        longitude: "0",
        rideId: null,
      };
      sosAlertMutation.mutate(alertData);
    }
  };

  if (!user) return null;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button 
          variant="destructive" 
          className="bg-emergency hover:bg-red-600 px-4 py-2 flex items-center space-x-2 font-semibold"
          data-testid="button-sos"
        >
          <AlertTriangle className="h-4 w-4" />
          <span>SOS</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center space-x-2 text-emergency">
            <AlertTriangle className="h-6 w-6" />
            <span>Emergency Alert</span>
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <p className="text-gray-700">
              Activating SOS will immediately:
            </p>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-emergency mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Share your live location</p>
                  <p className="text-xs text-gray-600">With emergency contacts and authorities</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Users className="h-5 w-5 text-emergency mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Notify emergency contacts</p>
                  <p className="text-xs text-gray-600">SMS alerts to your saved contacts</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-emergency mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Alert support team</p>
                  <p className="text-xs text-gray-600">24/7 emergency response activated</p>
                </div>
              </div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800 font-medium">
                Only use in genuine emergencies
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-sos-cancel">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSosActivation}
            disabled={isActivating || sosAlertMutation.isPending}
            className="bg-emergency hover:bg-red-600"
            data-testid="button-sos-confirm"
          >
            {isActivating || sosAlertMutation.isPending ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                Activating...
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Activate SOS
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
