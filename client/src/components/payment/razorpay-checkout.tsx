import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, CreditCard, Smartphone, Wallet } from "lucide-react";

// Extend window object to include Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayCheckoutProps {
  amount: number;
  rideId: string;
  onSuccess: (paymentId: string) => void;
  onError: (error: string) => void;
}

export default function RazorpayCheckout({ 
  amount, 
  rideId, 
  onSuccess, 
  onError 
}: RazorpayCheckoutProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setIsLoading(true);
    
    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay SDK");
      }

      // Create payment order
      const orderResponse = await apiRequest("POST", "/api/create-payment-order", {
        amount: amount,
        currency: "INR",
        receipt: `ride_${rideId}`
      });

      const orderData = await orderResponse.json();
      
      if (!orderData.orderId) {
        throw new Error("Failed to create payment order");
      }

      setIsProcessing(true);

      // Configure Razorpay options
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Pahel - SafeRide",
        description: "Ride Payment",
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            const verificationResponse = await apiRequest("POST", "/api/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              rideId: rideId
            });

            const verificationData = await verificationResponse.json();
            
            if (verificationData.success) {
              toast({
                title: "Payment Successful",
                description: "Your ride payment has been processed successfully",
              });
              onSuccess(response.razorpay_payment_id);
            } else {
              throw new Error("Payment verification failed");
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support if amount was deducted",
              variant: "destructive",
            });
            onError("Payment verification failed");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: "",
          email: "",
          contact: ""
        },
        notes: {
          ride_id: rideId,
          type: "ride_payment"
        },
        theme: {
          color: "#2563eb"
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast({
              title: "Payment Cancelled",
              description: "Payment was cancelled by user",
              variant: "destructive",
            });
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error: any) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
      onError(error.message || "Payment failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto" data-testid="razorpay-checkout">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Complete Payment
        </CardTitle>
        <CardDescription>
          Secure payment powered by Razorpay
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-primary" data-testid="amount-display">
            ₹{amount.toFixed(2)}
          </div>
          <p className="text-sm text-muted-foreground">Amount to pay</p>
        </div>
        
        <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
          <div className="flex flex-col items-center gap-1">
            <CreditCard className="h-4 w-4" />
            <span>Cards</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Smartphone className="h-4 w-4" />
            <span>UPI</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Wallet className="h-4 w-4" />
            <span>Wallets</span>
          </div>
        </div>
        
        <Button 
          onClick={handlePayment}
          disabled={isLoading || isProcessing}
          className="w-full"
          size="lg"
          data-testid="pay-now-button"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isProcessing ? "Processing..." : isLoading ? "Loading..." : "Pay Now"}
        </Button>
        
        <p className="text-xs text-center text-muted-foreground">
          By clicking "Pay Now", you agree to complete the payment through Razorpay's secure gateway
        </p>
      </CardContent>
    </Card>
  );
}