import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from "@/components/layout/navbar";
import { Link } from "wouter";
import { 
  MapPin, 
  Clock, 
  Car, 
  Star, 
  Shield, 
  AlertTriangle,
  MessageCircle,
  TrendingUp
} from "lucide-react";

export default function Home() {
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  const getWelcomeMessage = () => {
    switch (user.role) {
      case 'driver':
        return 'Ready to start earning with safe rides?';
      case 'admin':
        return 'Manage the SafeRide platform efficiently.';
      default:
        return 'Book safe rides with verified female drivers.';
    }
  };

  const getQuickActions = () => {
    switch (user.role) {
      case 'driver':
        return [
          { 
            title: 'Go Online', 
            description: 'Start accepting ride requests', 
            icon: Car, 
            href: '/driver/dashboard',
            color: 'bg-secondary'
          },
          { 
            title: 'View Earnings', 
            description: 'Check your weekly earnings', 
            icon: TrendingUp, 
            href: '/driver/dashboard',
            color: 'bg-accent'
          },
          { 
            title: 'Trip History', 
            description: 'View completed rides', 
            icon: Clock, 
            href: '/ride-history',
            color: 'bg-primary'
          },
          { 
            title: 'Driver Profile', 
            description: 'Update your information', 
            icon: Star, 
            href: '/driver/dashboard',
            color: 'bg-gray-600'
          }
        ];
      case 'admin':
        return [
          { 
            title: 'Admin Dashboard', 
            description: 'Manage users and drivers', 
            icon: Shield, 
            href: '/admin/dashboard',
            color: 'bg-primary'
          },
          { 
            title: 'SOS Alerts', 
            description: 'Monitor emergency alerts', 
            icon: AlertTriangle, 
            href: '/admin/dashboard',
            color: 'bg-emergency'
          },
          { 
            title: 'Analytics', 
            description: 'Platform performance', 
            icon: TrendingUp, 
            href: '/admin/dashboard',
            color: 'bg-accent'
          },
          { 
            title: 'Support', 
            description: 'Help center management', 
            icon: MessageCircle, 
            href: '/admin/dashboard',
            color: 'bg-secondary'
          }
        ];
      default:
        return [
          { 
            title: 'Book a Ride', 
            description: 'Find nearby female drivers', 
            icon: MapPin, 
            href: '/booking',
            color: 'bg-primary'
          },
          { 
            title: 'Ride History', 
            description: 'View your past trips', 
            icon: Clock, 
            href: '/ride-history',
            color: 'bg-secondary'
          },
          { 
            title: 'Emergency Contacts', 
            description: 'Manage safety contacts', 
            icon: Shield, 
            href: '/profile',
            color: 'bg-accent'
          },
          { 
            title: 'Become a Driver', 
            description: 'Start earning with SafeRide', 
            icon: Car, 
            href: '/driver/register',
            color: 'bg-gray-600'
          }
        ];
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary to-indigo-700 text-white rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
                  Welcome back, {user.firstName || user.email}!
                </h1>
                <p className="text-xl text-indigo-100" data-testid="text-welcome-message">
                  {getWelcomeMessage()}
                </p>
              </div>
              <div className="hidden md:block">
                <div className="bg-white/20 backdrop-blur rounded-xl p-4">
                  <Shield className="h-12 w-12 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {getQuickActions().map((action, index) => {
              const IconComponent = action.icon;
              return (
                <Link key={index} href={action.href}>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow group">
                    <CardContent className="p-6">
                      <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2" data-testid={`text-action-${index}`}>
                        {action.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {action.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Rides</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-rides">--</div>
              <p className="text-xs text-muted-foreground">
                Safe journeys completed
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Safety Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary" data-testid="text-safety-rating">4.9/5</div>
              <p className="text-xs text-muted-foreground">
                Platform safety score
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Drivers</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="text-active-drivers">250+</div>
              <p className="text-xs text-muted-foreground">
                Verified female drivers online
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Safety Reminder */}
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="bg-secondary w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Safety First</h3>
                <p className="text-gray-600 mb-4">
                  Remember to share your trip details with emergency contacts and use the SOS button if you need help.
                </p>
                <div className="flex space-x-4">
                  <Button size="sm" variant="outline" data-testid="button-safety-tips">
                    Safety Tips
                  </Button>
                  <Button size="sm" className="bg-emergency hover:bg-red-600" data-testid="button-emergency-contacts">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Emergency Contacts
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
