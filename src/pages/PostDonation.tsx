import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Clock, Package2, Utensils, Camera, Upload, X, Lock } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { donationStore } from '@/utils/donationStore';
import { uploadMediaWithFallback } from '@/utils/mediaUtils';

const donationSchema = z.object({
  foodType: z.string().min(1, 'Please specify the food type'),
  quantity: z.string().min(1, 'Please specify the quantity'),
  unit: z.string().min(1, 'Please select a unit'),
  pickupLocation: z.string().min(1, 'Please provide pickup location'),
  urgency: z.string().min(1, 'Please select urgency level'),
  description: z.string().optional(),
});

type DonationFormData = z.infer<typeof donationSchema>;

const PostDonation = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const form = useForm<DonationFormData>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      foodType: '',
      quantity: '',
      unit: '',
      pickupLocation: '',
      urgency: '',
      description: '',
    },
  });

  // Check authentication on component mount
  useEffect(() => {
    const checkAuth = () => {
      const userData = localStorage.getItem('userData');
      if (userData) {
        try {
          const parsedData = JSON.parse(userData);
          if (parsedData.role === 'donor') {
            setIsAuthenticated(true);
          } else {
            // User is logged in but not a donor
            toast({
              title: "Access Denied",
              description: "Only donors can post donations. Please sign up as a donor.",
              variant: "destructive",
            });
            navigate('/signup');
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
          navigate('/login');
        }
      } else {
        // No user data, redirect to login
        toast({
          title: "Login Required",
          description: "You must be logged in as a donor to post donations.",
          variant: "destructive",
        });
        navigate('/login');
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [navigate, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removePhoto = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
  };

  const onSubmit = async (values: DonationFormData) => {
    try {
      // Get user data for donor name
      const userData = localStorage.getItem('userData');
      let donorName = 'Anonymous Donor';
      
      if (userData) {
        try {
          const parsedData = JSON.parse(userData);
          donorName = parsedData.fullName || parsedData.organizationName || 'Anonymous Donor';
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }

      // Upload image with fallback to base64
      let photoUrl: string | undefined;
      if (selectedFile) {
        try {
          photoUrl = await uploadMediaWithFallback(selectedFile);
        } catch (error) {
          console.error('Error uploading image:', error);
          toast({
            title: "Upload Error",
            description: "Failed to upload image. Please try again.",
            variant: "destructive",
          });
          return;
        }
      }

      // Add donation to store
      const newDonation = donationStore.addDonation({
        donor: donorName,
        foodType: values.foodType,
        quantity: values.quantity,
        unit: values.unit,
        pickupLocation: values.pickupLocation,
        urgency: values.urgency,
        description: values.description,
        photoUrl: photoUrl,
        anonymous: donorName === 'Anonymous Donor'
      });

      console.log('Donation submitted:', newDonation);
      
      setIsSubmitted(true);
      toast({
        title: "Thank you! Your donation has been posted.",
        description: "Local charities and shelters will be notified shortly.",
        variant: "default",
      });
      
      // Reset form after success
      form.reset();
      removePhoto();
      
      // Reset success state after 5 seconds
      setTimeout(() => setIsSubmitted(false), 5000);
    } catch (error) {
      console.error('Error posting donation:', error);
      toast({
        title: "Error",
        description: "Failed to post donation. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-spin">
              <Package2 className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Checking Access...</CardTitle>
            <CardDescription>
              Verifying your authentication status
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Show access denied if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="h-8 w-8 text-destructive-foreground" />
            </div>
            <CardTitle className="text-2xl text-destructive">Access Denied</CardTitle>
            <CardDescription>
              You must be logged in as a donor to post donations. Please log in or sign up as a donor.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => navigate('/login')} 
              className="w-full"
            >
              Go to Login
            </Button>
            <Button 
              onClick={() => navigate('/signup')} 
              variant="outline"
              className="w-full"
            >
              Sign Up as Donor
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center mx-auto mb-4">
              <Package2 className="h-8 w-8 text-success-foreground" />
            </div>
            <CardTitle className="text-2xl text-success">Thank You!</CardTitle>
            <CardDescription>
              Your donation has been posted successfully. Local charities and shelters will be notified about your generous contribution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setIsSubmitted(false)} 
              className="w-full"
            >
              Post Another Donation
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Utensils className="h-8 w-8 text-primary mr-2" />
            <h1 className="text-3xl font-bold text-foreground">Post a Donation</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            List your surplus food in under 60 seconds and make a difference in your community
          </p>
        </div>

        {/* Main Form Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package2 className="h-5 w-5 mr-2 text-primary" />
              Food Donation Details
            </CardTitle>
            <CardDescription>
              Help us connect your surplus food with those who need it most
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Food Type */}
                <FormField
                  control={form.control}
                  name="foodType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Utensils className="h-4 w-4 mr-2" />
                        Food Type
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Cooked rice, Fresh vegetables, Packaged snacks"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Please specify if vegetarian/non-vegetarian and any allergens
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Food Photo Upload */}
                <div className="space-y-2">
                  <FormLabel className="flex items-center">
                    <Camera className="h-4 w-4 mr-2" />
                    Food Photo (Optional)
                  </FormLabel>
                  <div className="space-y-4">
                    {/* Photo Preview */}
                    {previewUrl ? (
                      <div className="relative">
                        <img 
                          src={previewUrl} 
                          alt="Food preview" 
                          className="w-full h-48 object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={removePhoto}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                        <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground mb-2">No photo selected</p>
                        <p className="text-sm text-muted-foreground">Upload a photo to help receivers see your donation</p>
                      </div>
                    )}
                    
                    {/* File Input */}
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="flex-1"
                      />
                      {selectedFile && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={removePhoto}
                        >
                          <X className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                  <FormDescription>
                    Upload a clear photo of your food donation to help receivers make informed decisions
                  </FormDescription>
                </div>

                {/* Quantity and Unit */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="10"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select unit" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="kg">Kilograms</SelectItem>
                            <SelectItem value="lbs">Pounds</SelectItem>
                            <SelectItem value="plates">Plates</SelectItem>
                            <SelectItem value="portions">Portions</SelectItem>
                            <SelectItem value="boxes">Boxes</SelectItem>
                            <SelectItem value="bags">Bags</SelectItem>
                            <SelectItem value="pieces">Pieces</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Pickup Location */}
                <FormField
                  control={form.control}
                  name="pickupLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Pickup Location
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Full address with landmarks"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide complete address so volunteers can easily find you
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Urgency */}
                <FormField
                  control={form.control}
                  name="urgency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Clock className="h-4 w-4 mr-2" />
                        Urgency Level
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="When should this be picked up?" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="immediate">🔴 Immediate (within 1 hour)</SelectItem>
                          <SelectItem value="few-hours">🟡 Within a few hours</SelectItem>
                          <SelectItem value="today">🟢 Anytime today</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Help us prioritize based on food freshness and urgency
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Additional Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special instructions, cooking details, or additional information..."
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Share any cooking instructions, storage requirements, or special details
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-semibold bg-success hover:bg-success/90 text-success-foreground shadow-lg hover:shadow-xl transition-all duration-200"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    "Posting Donation..."
                  ) : (
                    <>
                      <Package2 className="h-5 w-5 mr-2" />
                      Donate Now
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Footer Message */}
        <div className="text-center mt-8 p-4 bg-card rounded-lg">
          <p className="text-muted-foreground">
            🌟 <strong>Thank you for reducing food waste!</strong> Your donation helps build a stronger, more caring community.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PostDonation;