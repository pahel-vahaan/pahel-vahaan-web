import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/layout/navbar";
import { useQuery } from "@tanstack/react-query";
import { 
  Users, 
  Car, 
  AlertTriangle, 
  TrendingUp, 
  FileCheck, 
  MapPin, 
  Shield,
  Search,
  Filter,
  Download,
  Calendar,
  IndianRupee,
  Clock,
  Star
} from "lucide-react";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("overview");

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "You don't have admin access. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  // Fetch admin data
  const { data: sosAlerts } = useQuery({
    queryKey: ['/api/sos/active'],
    enabled: !!user && user.role === 'admin',
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  // Mock data for demonstration
  const stats = {
    totalUsers: 2847,
    activeDrivers: 156,
    todayTrips: 89,
    revenue: 45230,
    activeSOS: sosAlerts?.length || 0,
    pendingVerifications: 12
  };

  const mockDrivers = [
    { id: 1, name: "Priya Sharma", status: "pending", documents: 5, phone: "+91 98765 43210" },
    { id: 2, name: "Anjali Gupta", status: "approved", documents: 6, phone: "+91 98765 43211" },
    { id: 3, name: "Meera Singh", status: "rejected", documents: 4, phone: "+91 98765 43212" },
  ];

  const mockTrips = [
    { id: 1, passenger: "Riya Patel", driver: "Priya S.", status: "completed", fare: 250, time: "2 hours ago" },
    { id: 2, passenger: "Kavya Reddy", driver: "Anjali G.", status: "in_progress", fare: 180, time: "30 min ago" },
    { id: 3, passenger: "Shreya Jain", driver: "Meera S.", status: "cancelled", fare: 0, time: "1 hour ago" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="text-page-title">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">Manage your SafeRide platform</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="outline" data-testid="button-export-data">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            {stats.activeSOS > 0 && (
              <Button variant="destructive" data-testid="button-emergency-alerts">
                <AlertTriangle className="h-4 w-4 mr-2" />
                {stats.activeSOS} Active SOS
              </Button>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-users">
                {stats.totalUsers.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Drivers</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-active-drivers">
                {stats.activeDrivers}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.pendingVerifications} pending verification
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Trips</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-todays-trips">
                {stats.todayTrips}
              </div>
              <p className="text-xs text-muted-foreground">
                +8% from yesterday
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-revenue">
                ₹{stats.revenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Today's earnings
              </p>
            </CardContent>
          </Card>
        </div>

        {/* SOS Alerts */}
        {sosAlerts && sosAlerts.length > 0 && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                <span>Active Emergency Alerts</span>
                <Badge variant="destructive">{sosAlerts.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sosAlerts.map((alert: any) => (
                  <div key={alert.id} className="bg-white rounded-lg p-4 border border-red-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-red-900">
                          Emergency Alert #{alert.id.slice(0, 8)}
                        </p>
                        <p className="text-sm text-red-700">
                          Location: {alert.latitude}, {alert.longitude}
                        </p>
                        <p className="text-xs text-red-600">
                          {new Date(alert.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Button size="sm" variant="destructive" data-testid={`button-respond-${alert.id}`}>
                        Respond
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="drivers" data-testid="tab-drivers">Drivers</TabsTrigger>
            <TabsTrigger value="trips" data-testid="tab-trips">Trips</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-secondary rounded-full"></div>
                      <p className="text-sm">New driver registration: Priya Sharma</p>
                      <span className="text-xs text-gray-500">5 min ago</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <p className="text-sm">Trip completed: Riya → MG Road</p>
                      <span className="text-xs text-gray-500">12 min ago</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>
                      <p className="text-sm">Document verified: Anjali Gupta</p>
                      <span className="text-xs text-gray-500">1 hour ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Platform Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Platform Health</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">System Status</span>
                      <Badge className="bg-secondary">Operational</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Average Response Time</span>
                      <span className="text-sm font-semibold">2.3s</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Drivers Online</span>
                      <span className="text-sm font-semibold">{stats.activeDrivers}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Safety Score</span>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-accent fill-current" />
                        <span className="text-sm font-semibold">4.9/5</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="drivers" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Car className="h-5 w-5" />
                    <span>Driver Management</span>
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search drivers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                        data-testid="input-search-drivers"
                      />
                    </div>
                    <Button variant="outline" size="sm" data-testid="button-filter-drivers">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockDrivers.map((driver) => (
                    <div key={driver.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="bg-primary/10 p-2 rounded-full">
                            <Car className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold" data-testid={`text-driver-name-${driver.id}`}>
                              {driver.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {driver.phone} • {driver.documents} documents
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Badge 
                            className={
                              driver.status === 'approved' ? 'bg-secondary' :
                              driver.status === 'rejected' ? 'bg-red-500' :
                              'bg-yellow-500'
                            }
                            data-testid={`badge-status-${driver.id}`}
                          >
                            {driver.status}
                          </Badge>
                          
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" data-testid={`button-view-${driver.id}`}>
                              View Details
                            </Button>
                            {driver.status === 'pending' && (
                              <>
                                <Button size="sm" className="bg-secondary" data-testid={`button-approve-${driver.id}`}>
                                  Approve
                                </Button>
                                <Button size="sm" variant="destructive" data-testid={`button-reject-${driver.id}`}>
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trips" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Trip Monitoring</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTrips.map((trip) => (
                    <div key={trip.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold" data-testid={`text-trip-${trip.id}`}>
                            {trip.passenger} → {trip.driver}
                          </p>
                          <p className="text-sm text-gray-600">{trip.time}</p>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <Badge 
                            className={
                              trip.status === 'completed' ? 'bg-secondary' :
                              trip.status === 'in_progress' ? 'bg-primary' :
                              'bg-red-500'
                            }
                            data-testid={`badge-trip-status-${trip.id}`}
                          >
                            {trip.status.replace('_', ' ')}
                          </Badge>
                          
                          <div className="text-right">
                            <p className="font-semibold">₹{trip.fare}</p>
                          </div>
                          
                          <Button size="sm" variant="outline" data-testid={`button-view-trip-${trip.id}`}>
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Growth Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>User Growth</span>
                      <span className="font-semibold text-secondary">+12%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Driver Signups</span>
                      <span className="font-semibold text-primary">+8%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Trip Volume</span>
                      <span className="font-semibold text-accent">+15%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Revenue Growth</span>
                      <span className="font-semibold text-secondary">+18%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Star className="h-5 w-5" />
                    <span>Quality Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Average Rating</span>
                      <span className="font-semibold">4.9/5</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Completion Rate</span>
                      <span className="font-semibold">98.5%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Response Time</span>
                      <span className="font-semibold">2.3 min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Safety Score</span>
                      <span className="font-semibold text-secondary">99.2%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
