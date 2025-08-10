import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shield, 
  UserCheck, 
  MapPin, 
  Headphones, 
  Star, 
  Users, 
  ShieldCheck,
  Car,
  MessageCircle,
  AlertTriangle,
  Award,
  Play,
  Download
} from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleBecomeDriver = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white rounded-xl p-2">
                <Shield className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-gray-900">SafeRide</span>
              <span className="bg-secondary text-white text-xs px-2 py-1 rounded-full">Women Only</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-primary">Features</a>
              <a href="#safety" className="text-gray-600 hover:text-primary">Safety</a>
              <a href="#drivers" className="text-gray-600 hover:text-primary">Become a Driver</a>
              <a href="#support" className="text-gray-600 hover:text-primary">Support</a>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="destructive" 
                className="px-4 py-2 flex items-center space-x-2"
                data-testid="button-sos"
              >
                <AlertTriangle className="h-4 w-4" />
                <span>SOS</span>
              </Button>
              
              <Button onClick={handleLogin} data-testid="button-signup">
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <Award className="text-accent h-5 w-5" />
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm">
                  India's Safest Ride-Sharing Platform
                </span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Safe Rides for <span className="text-accent">Women</span>, by Women
              </h1>
              
              <p className="text-xl mb-8 text-indigo-100 leading-relaxed">
                Experience worry-free transportation with our women-only ride-sharing platform. 
                Verified female drivers, real-time tracking, and 24/7 emergency support.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button 
                  onClick={handleLogin}
                  className="bg-secondary hover:bg-emerald-600 px-8 py-4 flex items-center justify-center space-x-2"
                  data-testid="button-download-app"
                >
                  <Download className="h-5 w-5" />
                  <span>Download App</span>
                </Button>
                
                <Button 
                  onClick={handleBecomeDriver}
                  variant="outline" 
                  className="bg-white/10 backdrop-blur border-white/20 hover:bg-white/20 px-8 py-4"
                  data-testid="button-become-driver"
                >
                  <Car className="h-5 w-5 mr-2" />
                  Become a Driver
                </Button>
              </div>
              
              {/* Trust Indicators */}
              <div className="flex items-center space-x-8 text-indigo-100">
                <div className="flex items-center space-x-2">
                  <Star className="text-accent h-4 w-4" />
                  <span data-testid="text-rating">4.9/5 Rating</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="text-accent h-4 w-4" />
                  <span data-testid="text-users">50K+ Women</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="text-accent h-4 w-4" />
                  <span data-testid="text-verification">100% Verified</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white/10 backdrop-blur rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-6">
                  <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="text-white h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Safe & Secure</h3>
                  <p className="text-indigo-100">Women-only platform with verified drivers</p>
                </div>
                
                {/* Mock UI Elements */}
                <div className="space-y-4">
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>Current Location</span>
                    </div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin className="h-4 w-4 text-secondary" />
                      <span>Where to?</span>
                    </div>
                  </div>
                  <Button className="bg-primary text-white w-full py-2 text-sm font-semibold">
                    Find Female Drivers
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Features Section */}
      <section id="safety" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Your Safety is Our Priority</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Advanced safety features designed specifically for women's transportation needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="bg-red-50 border-none group hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="bg-emergency w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <AlertTriangle className="text-white h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">SOS Emergency</h3>
                <p className="text-gray-600">One-tap emergency alert to family, friends, and local authorities with live location sharing</p>
              </CardContent>
            </Card>
            
            <Card className="bg-green-50 border-none group hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <UserCheck className="text-white h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Verified Drivers</h3>
                <p className="text-gray-600">Background-checked female drivers with document verification and regular safety training</p>
              </CardContent>
            </Card>
            
            <Card className="bg-blue-50 border-none group hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="bg-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <MapPin className="text-white h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Live Tracking</h3>
                <p className="text-gray-600">Real-time trip tracking shared with emergency contacts throughout the journey</p>
              </CardContent>
            </Card>
            
            <Card className="bg-yellow-50 border-none group hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="bg-accent w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Headphones className="text-white h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">24/7 Support</h3>
                <p className="text-gray-600">Round-the-clock customer support with dedicated women safety specialists</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Complete Ride-Sharing Ecosystem</h2>
            <p className="text-xl text-gray-300">From passengers to drivers to admin management - everything you need</p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8">
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-8">
                <div className="bg-primary w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                  <Users className="text-white h-8 w-8" />
                </div>
                <h3 className="text-2xl font-semibold mb-4">Passenger App</h3>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Live map with female drivers only</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Multiple ride types (Bike/Auto/Car)</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Real-time tracking & ETA</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Emergency SOS with contacts</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-8">
                <div className="bg-secondary w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                  <Car className="text-white h-8 w-8" />
                </div>
                <h3 className="text-2xl font-semibold mb-4">Driver App</h3>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Document verification system</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Accept/reject ride requests</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>GPS navigation to pickup</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Earnings dashboard</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-8">
                <div className="bg-accent w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                  <Shield className="text-white h-8 w-8" />
                </div>
                <h3 className="text-2xl font-semibold mb-4">Admin Panel</h3>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>User & driver management</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Document approval system</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Live trip monitoring</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <ShieldCheck className="text-secondary h-4 w-4" />
                    <span>Analytics & reports</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ready to Experience Safe Rides?</h2>
          <p className="text-xl mb-8 text-indigo-100">
            Join thousands of women who trust SafeRide for their daily transportation needs
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8">
            <Button 
              onClick={handleLogin}
              className="bg-white text-primary hover:bg-gray-100 px-8 py-4 flex items-center justify-center space-x-2"
              data-testid="button-get-started"
            >
              <Play className="h-5 w-5" />
              <div className="text-left">
                <div className="text-xs">Get Started</div>
                <div className="text-sm font-bold">SafeRide</div>
              </div>
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-8 text-indigo-200">
            <div className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Free Download</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Secure</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4" />
              <span>4.9/5 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-primary text-white rounded-xl p-2">
                  <Shield className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold">SafeRide</span>
              </div>
              <p className="text-gray-300 mb-6">
                India's first women-only ride-sharing platform focused on safety, trust, and convenience.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-6">For Passengers</h3>
              <ul className="space-y-3 text-gray-300">
                <li><a href="#" className="hover:text-white">How to Book</a></li>
                <li><a href="#" className="hover:text-white">Safety Features</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Emergency Help</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-6">For Drivers</h3>
              <ul className="space-y-3 text-gray-300">
                <li><a href="#" className="hover:text-white">Become a Driver</a></li>
                <li><a href="#" className="hover:text-white">Requirements</a></li>
                <li><a href="#" className="hover:text-white">Earnings</a></li>
                <li><a href="#" className="hover:text-white">Training</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-6">Support</h3>
              <ul className="space-y-3 text-gray-300">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
              
              <Card className="mt-8 bg-emergency/20 border border-emergency/30">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="text-emergency h-4 w-4" />
                    <span className="font-semibold">24/7 Emergency</span>
                  </div>
                  <p className="text-sm text-gray-300">Call: 1800-SAFERIDE</p>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 SafeRide. All rights reserved. Making transportation safer for women across India.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
