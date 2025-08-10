import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Booking from "@/pages/passenger/booking";
import RideHistory from "@/pages/passenger/ride-history";
import Payment from "@/pages/passenger/payment";
import DriverDashboard from "@/pages/driver/dashboard";
import DriverRegistration from "@/pages/driver/registration";
import AdminDashboard from "@/pages/admin/dashboard";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/passenger/booking" component={Booking} />
          <Route path="/passenger/history" component={RideHistory} />
          <Route path="/passenger/payment/:rideId" component={Payment} />
          <Route path="/driver/dashboard" component={DriverDashboard} />
          <Route path="/driver/register" component={DriverRegistration} />
          {user?.role === 'admin' && (
            <Route path="/admin/dashboard" component={AdminDashboard} />
          )}
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
