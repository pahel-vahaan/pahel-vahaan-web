import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import RazorpayCheckout from "@/components/payment/razorpay-checkout";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, MapPin, Clock, Car, User, CreditCard } from "lucide-react";
import type { Ride } from "@shared/schema";

export default function Payment() {
  const [, params] = useRoute("/passenger/payment/:rideId");
  const [, setLocation] = useLocation();
  const [showPayment, setShowPayment] = useState(false);
  const { toast } = useToast();

  const rideId = params?.rideId;

  const { data: ride, isLoading } = useQuery<Ride>({
    queryKey: ['/api/rides', rideId],
    enabled: !!rideId
  });

  useEffect(() => {
    if (ride && ride.status === 'completed' && !ride.actualFare) {
      // Show payment interface for completed rides without payment
      setShowPayment(true);
    }
  }, [ride]);

  const handlePaymentSuccess = (paymentId: string) => {
    toast({
      title: "Payment Successful!",
      description: "Thank you for completing your payment",
    });
    
    // Redirect to ride history
    setTimeout(() => {
      setLocation("/passenger/history");
    }, 2000);
  };

  const handlePaymentError = (error: string) => {
    console.error("Payment failed:", error);
    // Keep user on payment page to retry
  };

  if (!rideId) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Invalid Payment Link</h1>
          <p className="text-muted-foreground mt-2">This payment link is invalid or expired.</p>
          <Button onClick={() => setLocation("/passenger/history")} className="mt-4">
            Go to Ride History
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Ride Not Found</h1>
          <p className="text-muted-foreground mt-2">The requested ride could not be found.</p>
          <Button onClick={() => setLocation("/passenger/history")} className="mt-4">
            Go to Ride History
          </Button>
        </div>
      </div>
    );
  }

  const fareAmount = ride.actualFare ? parseFloat(ride.actualFare) : parseFloat(ride.estimatedFare || "0");

  return (
    <div className="container mx-auto p-4 max-w-2xl" data-testid="payment-page">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/passenger/history")}
          className="mb-4"
          data-testid="back-button"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to History
        </Button>
        
        <h1 className="text-2xl font-bold">Complete Payment</h1>
        <p className="text-muted-foreground">Review your ride details and complete the payment</p>
      </div>

      <div className="space-y-6">
        {/* Ride Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Ride Summary
            </CardTitle>
            <CardDescription>Trip details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-green-600 mt-1" />
                <div>
                  <p className="text-sm font-medium">Pickup</p>
                  <p className="text-sm text-muted-foreground">{ride.pickupAddress}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-red-600 mt-1" />
                <div>
                  <p className="text-sm font-medium">Destination</p>
                  <p className="text-sm text-muted-foreground">{ride.destinationAddress}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Duration: {ride.actualDuration || ride.estimatedDuration || "N/A"} min</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span>Vehicle: {ride.vehicleType}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="font-medium">Status:</span>
              <Badge variant={ride.status === 'completed' ? 'default' : 'secondary'}>
                {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Payment Section */}
        {ride.status === 'completed' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Base Fare</span>
                    <span>₹{fareAmount.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span>Platform Fee</span>
                    <span>₹5.00</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span>₹{((fareAmount + 5) * 0.18).toFixed(2)}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount</span>
                    <span>₹{((fareAmount + 5) * 1.18).toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {showPayment && (
              <RazorpayCheckout
                amount={parseFloat(((fareAmount + 5) * 1.18).toFixed(2))}
                rideId={ride.id}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            )}
          </>
        )}

        {ride.status !== 'completed' && (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">
                Payment will be available once your ride is completed.
              </p>
              <Button 
                onClick={() => setLocation("/passenger/booking")} 
                className="mt-4"
                data-testid="book-another-ride-button"
              >
                Book Another Ride
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}