import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, Filter, ChefHat, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Footer from "@/components/Footer";
import { donationStore, Donation } from "@/utils/donationStore";

const GetMatched = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("distance");
  const [filterBy, setFilterBy] = useState("all");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [donations, setDonations] = useState<Donation[]>([]);

  // Load donations from store
  useEffect(() => {
    const loadDonations = () => {
      const availableDonations = donationStore.getAvailableDonations();
      setDonations(availableDonations);
    };

    // Load initial data
    loadDonations();

    // Subscribe to changes
    const unsubscribe = donationStore.subscribe(loadDonations);

    return () => unsubscribe();
  }, []);

  const handleAcceptDonation = (donationId: string, donorName: string) => {
    // Update donation status to taken
    donationStore.updateDonationStatus(donationId, 'taken');
    
    toast({
      title: "Donation Accepted! 🎉",
      description: `You've accepted the donation from ${donorName}. Please coordinate pickup with the donor.`,
    });
  };

  const handleViewLocation = (location: string) => {
    toast({
      title: "Opening Location",
      description: `Showing location: ${location}`,
    });
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "immediate":
        return "destructive";
      case "few-hours":
        return "secondary";
      case "today":
        return "outline";
      default:
        return "outline";
    }
  };

  const getUrgencyLabel = (urgency: string) => {
    switch (urgency) {
      case "immediate":
        return "Immediate";
      case "few-hours":
        return "Within a few hours";
      case "today":
        return "Anytime today";
      default:
        return urgency;
    }
  };

  // Check authentication on component mount
  useEffect(() => {
    const checkAuth = () => {
      const userData = localStorage.getItem('userData');
      if (userData) {
        try {
          const parsedData = JSON.parse(userData);
          if (parsedData.role === 'receiver') {
            setIsAuthenticated(true);
          } else {
            // User is logged in but not a receiver
            toast({
              title: "Access Denied",
              description: "Only receivers can view available donations. Please sign up as a receiver.",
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
          description: "You must be logged in as a receiver to view donations.",
          variant: "destructive",
        });
        navigate('/login');
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [navigate, toast]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-spin">
              <ChefHat className="h-8 w-8 text-primary-foreground" />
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
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="h-8 w-8 text-destructive-foreground" />
            </div>
            <CardTitle className="text-2xl text-destructive">Access Denied</CardTitle>
            <CardDescription>
              You must be logged in as a receiver to view available donations. Please log in or sign up as a receiver.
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
              Sign Up as Receiver
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-6 py-12">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Find Your Match</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover available food donations near you in real-time
          </p>
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={filterBy} onValueChange={setFilterBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by food type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Food Types</SelectItem>
                <SelectItem value="vegetarian">Vegetarian</SelectItem>
                <SelectItem value="non-vegetarian">Non-Vegetarian</SelectItem>
                <SelectItem value="baked-goods">Baked Goods</SelectItem>
                <SelectItem value="fresh-produce">Fresh Produce</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="distance">Distance</SelectItem>
              <SelectItem value="urgency">Urgency</SelectItem>
              <SelectItem value="time">Recently Posted</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Donations Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {donations.map((donation) => (
            <Card key={donation.id} className="relative hover:shadow-lg transition-shadow">
              {donation.isNew && (
                <Badge className="absolute -top-2 -right-2 bg-green-500 text-white">
                  New Match!
                </Badge>
              )}
              
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ChefHat className="w-5 h-5 text-primary" />
                  {donation.donor}
                </CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  Updated {donation.timePosted}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground">{donation.foodType}</h4>
                  <p className="text-sm text-muted-foreground">{donation.quantity} {donation.unit}</p>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{donation.pickupLocation}</span>
                </div>

                {donation.description && (
                  <div className="text-sm text-muted-foreground">
                    <p>{donation.description}</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Badge variant={getUrgencyColor(donation.urgency)}>
                    {getUrgencyLabel(donation.urgency)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Expires in {donation.expiryTime}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2">
                <Button 
                  onClick={() => handleAcceptDonation(donation.id, donation.donor)}
                  className="flex-1"
                >
                  Accept Donation
                </Button>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => handleViewLocation(donation.pickupLocation)}
                >
                  <MapPin className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {donations.length === 0 && (
          <div className="text-center py-12">
            <ChefHat className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No matches found</h3>
            <p className="text-muted-foreground">
              We'll notify you when new donations become available in your area.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default GetMatched;