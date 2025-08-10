import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/layout/navbar";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Car, 
  FileText, 
  Shield, 
  CheckCircle, 
  Upload,
  User,
  CreditCard,
  MapPin
} from "lucide-react";

interface DriverFormData {
  licenseNumber: string;
  vehicleType: 'bike' | 'auto' | 'car';
  vehicleModel: string;
  vehicleNumber: string;
  currentLatitude?: number;
  currentLongitude?: number;
}

export default function DriverRegistration() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<DriverFormData>({
    licenseNumber: '',
    vehicleType: 'car',
    vehicleModel: '',
    vehicleNumber: '',
  });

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

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            currentLatitude: position.coords.latitude,
            currentLongitude: position.coords.longitude
          }));
        },
        (error) => {
          console.error("Location error:", error);
        }
      );
    }
  }, []);

  const registerDriverMutation = useMutation({
    mutationFn: async (data: DriverFormData) => {
      const response = await apiRequest("POST", "/api/driver/register", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration Submitted",
        description: "Your driver application has been submitted for review.",
      });
      setCurrentStep(4); // Success step
    },
    onError: (error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: keyof DriverFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      // Submit form
      registerDriverMutation.mutate(formData);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getStepValidation = () => {
    switch (currentStep) {
      case 1:
        return formData.licenseNumber.length > 0;
      case 2:
        return formData.vehicleType && formData.vehicleModel && formData.vehicleNumber;
      case 3:
        return true; // Document upload step
      default:
        return false;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  const steps = [
    { number: 1, title: "Personal Info", icon: User },
    { number: 2, title: "Vehicle Details", icon: Car },
    { number: 3, title: "Documents", icon: FileText },
    { number: 4, title: "Verification", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900" data-testid="text-page-title">
            Become a SafeRide Driver
          </h1>
          <p className="text-gray-600">Join our community of verified female drivers</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isCompleted 
                      ? 'bg-secondary border-secondary text-white' 
                      : isActive 
                        ? 'bg-primary border-primary text-white'
                        : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <IconComponent className="h-5 w-5" />
                    )}
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p className={`text-sm font-medium ${
                      isActive ? 'text-primary' : isCompleted ? 'text-secondary' : 'text-gray-500'
                    }`}>
                      Step {step.number}
                    </p>
                    <p className={`text-xs ${
                      isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-4 ${
                      isCompleted ? 'bg-secondary' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <Card>
          <CardContent className="p-8">
            {currentStep === 1 && (
              <div className="space-y-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-6 w-6 text-primary" />
                    <span>Personal Information</span>
                  </CardTitle>
                </CardHeader>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={user.firstName || ''}
                      disabled
                      data-testid="input-first-name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={user.lastName || ''}
                      disabled
                      data-testid="input-last-name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={user.email || ''}
                      disabled
                      data-testid="input-email"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">Driving License Number *</Label>
                    <Input
                      id="licenseNumber"
                      placeholder="Enter your license number"
                      value={formData.licenseNumber}
                      onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                      data-testid="input-license-number"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    <span className="font-semibold text-blue-900">Verification Required</span>
                  </div>
                  <p className="text-sm text-blue-800">
                    All personal information will be verified through government databases for security.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="flex items-center space-x-2">
                    <Car className="h-6 w-6 text-primary" />
                    <span>Vehicle Information</span>
                  </CardTitle>
                </CardHeader>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="vehicleType">Vehicle Type *</Label>
                    <Select 
                      value={formData.vehicleType} 
                      onValueChange={(value) => handleInputChange('vehicleType', value)}
                    >
                      <SelectTrigger data-testid="select-vehicle-type">
                        <SelectValue placeholder="Select vehicle type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bike">Bike/Scooter</SelectItem>
                        <SelectItem value="auto">Auto Rickshaw</SelectItem>
                        <SelectItem value="car">Car</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="vehicleModel">Vehicle Model *</Label>
                    <Input
                      id="vehicleModel"
                      placeholder="e.g., Honda City, Maruti Swift"
                      value={formData.vehicleModel}
                      onChange={(e) => handleInputChange('vehicleModel', e.target.value)}
                      data-testid="input-vehicle-model"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="vehicleNumber">Vehicle Registration Number *</Label>
                    <Input
                      id="vehicleNumber"
                      placeholder="e.g., KA-01-AB-1234"
                      value={formData.vehicleNumber}
                      onChange={(e) => handleInputChange('vehicleNumber', e.target.value.toUpperCase())}
                      data-testid="input-vehicle-number"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Vehicle Requirements</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                      <div>
                        <p className="font-medium">Vehicle Age</p>
                        <p className="text-sm text-gray-600">Must be less than 10 years old</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                      <div>
                        <p className="font-medium">Insurance</p>
                        <p className="text-sm text-gray-600">Valid comprehensive insurance required</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                      <div>
                        <p className="font-medium">Pollution Certificate</p>
                        <p className="text-sm text-gray-600">Valid PUC certificate needed</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                      <div>
                        <p className="font-medium">Safety Features</p>
                        <p className="text-sm text-gray-600">GPS tracking will be installed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-6 w-6 text-primary" />
                    <span>Document Upload</span>
                  </CardTitle>
                </CardHeader>

                <div className="grid md:grid-cols-2 gap-6">
                  {[
                    { name: "Aadhar Card", required: true, icon: CreditCard },
                    { name: "PAN Card", required: true, icon: CreditCard },
                    { name: "Driving License", required: true, icon: FileText },
                    { name: "Vehicle RC", required: true, icon: Car },
                    { name: "Insurance Certificate", required: true, icon: Shield },
                    { name: "Pollution Certificate", required: true, icon: CheckCircle },
                  ].map((doc, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <doc.icon className="h-5 w-5 text-primary" />
                          <span className="font-medium">{doc.name}</span>
                          {doc.required && <span className="text-red-500 text-sm">*</span>}
                        </div>
                      </div>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-1">Click to upload {doc.name}</p>
                        <p className="text-xs text-gray-500">PNG, JPG, PDF up to 5MB</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="h-5 w-5 text-yellow-600" />
                    <span className="font-semibold text-yellow-900">Document Guidelines</span>
                  </div>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• All documents must be clear and readable</li>
                    <li>• Documents should be current and not expired</li>
                    <li>• Name on all documents should match exactly</li>
                    <li>• Verification may take 24-48 hours</li>
                  </ul>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="text-center space-y-6">
                <div className="flex justify-center">
                  <div className="bg-secondary/10 rounded-full p-6">
                    <CheckCircle className="h-16 w-16 text-secondary" />
                  </div>
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
                  <p className="text-gray-600 text-lg">
                    Your driver registration has been submitted successfully.
                  </p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-left">
                  <h3 className="font-semibold text-green-900 mb-3">What happens next?</h3>
                  <div className="space-y-3 text-sm text-green-800">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">1</span>
                      </div>
                      <p>Document verification (24-48 hours)</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">2</span>
                      </div>
                      <p>Background verification and police clearance</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">3</span>
                      </div>
                      <p>Mandatory safety training session</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">4</span>
                      </div>
                      <p>Vehicle inspection and GPS installation</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">5</span>
                      </div>
                      <p>Account activation and start earning!</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center space-x-4">
                  <Button data-testid="button-back-home">
                    <MapPin className="h-4 w-4 mr-2" />
                    Back to Home
                  </Button>
                  <Button variant="outline" data-testid="button-track-application">
                    Track Application Status
                  </Button>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            {currentStep < 4 && (
              <div className="flex justify-between pt-8 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  data-testid="button-previous"
                >
                  Previous
                </Button>
                
                <Button
                  onClick={handleNext}
                  disabled={!getStepValidation() || registerDriverMutation.isPending}
                  data-testid="button-next"
                >
                  {registerDriverMutation.isPending ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Submitting...
                    </>
                  ) : currentStep === 3 ? (
                    'Submit Application'
                  ) : (
                    'Next'
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
