import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { Plus, Edit, Trash2, Calendar, MapPin } from "lucide-react";

interface DonationFormData {
  foodType: string;
  quantity: string;
  pickupLocation: string;
  pickupDeadline: string;
  description: string;
}

// Mock data for donations
const mockDonations = [
  {
    id: 1,
    foodType: "Cooked Meals",
    quantity: "Feeds 15-20 people",
    location: "123 Main St, Downtown",
    deadline: "2024-01-20 18:00",
    status: "available",
    datePosted: "2024-01-19"
  },
  {
    id: 2,
    foodType: "Baked Goods",
    quantity: "30 pastries",
    location: "456 Oak Ave, Midtown",
    deadline: "2024-01-19 20:00",
    status: "claimed",
    datePosted: "2024-01-18"
  }
];

const DonorDashboard = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<DonationFormData>();

  const onSubmit = (data: DonationFormData) => {
    console.log("New donation:", data);
    // Handle donation submission
    setIsDialogOpen(false);
    reset();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "available":
        return <Badge className="bg-green-100 text-green-800">Available</Badge>;
      case "claimed":
        return <Badge className="bg-orange-100 text-orange-800">Claimed</Badge>;
      case "collected":
        return <Badge className="bg-gray-100 text-gray-800">Collected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const activeDonations = mockDonations.filter(d => d.status !== "collected");
  const pastDonations = mockDonations.filter(d => d.status === "collected");

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">My Dashboard</h1>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Post New Donation
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add a New Food Donation</DialogTitle>
                <DialogDescription>
                  Fill in the details about your food donation to connect with local receivers.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="foodType">Food Type</Label>
                  <Select onValueChange={(value) => setValue("foodType", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select food type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cooked-meals">Cooked Meals</SelectItem>
                      <SelectItem value="groceries">Groceries</SelectItem>
                      <SelectItem value="baked-goods">Baked Goods</SelectItem>
                      <SelectItem value="produce">Produce</SelectItem>
                      <SelectItem value="packaged-food">Packaged Food</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity/Servings</Label>
                  <Input
                    id="quantity"
                    {...register("quantity", { required: "Quantity is required" })}
                    placeholder="e.g., Feeds 10-15 people, Approx. 5 kg"
                  />
                  {errors.quantity && (
                    <p className="text-sm text-destructive">{errors.quantity.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickupLocation">Pickup Location</Label>
                  <Input
                    id="pickupLocation"
                    {...register("pickupLocation", { required: "Pickup location is required" })}
                    placeholder="Enter address or drop a pin"
                  />
                  {errors.pickupLocation && (
                    <p className="text-sm text-destructive">{errors.pickupLocation.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickupDeadline">Pickup Deadline</Label>
                  <Input
                    id="pickupDeadline"
                    type="datetime-local"
                    {...register("pickupDeadline", { required: "Pickup deadline is required" })}
                  />
                  {errors.pickupDeadline && (
                    <p className="text-sm text-destructive">{errors.pickupDeadline.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description/Special Instructions</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Any allergen information, heating instructions, or contact details..."
                    rows={3}
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    Post Donation
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* My Donations Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Manage Your Donations</h2>
          
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="active">Active Donations</TabsTrigger>
              <TabsTrigger value="past">Past Donations</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-6">
              <div className="grid gap-4">
                {activeDonations.length > 0 ? (
                  activeDonations.map((donation) => (
                    <Card key={donation.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{donation.foodType}</h3>
                              {getStatusBadge(donation.status)}
                            </div>
                            
                            <div className="space-y-1 text-muted-foreground">
                              <p className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Posted: {donation.datePosted}
                              </p>
                              <p className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                {donation.location}
                              </p>
                              <p>Quantity: {donation.quantity}</p>
                              <p>Pickup by: {new Date(donation.deadline).toLocaleString()}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-muted-foreground">No active donations. Click "Post New Donation" to get started!</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="past" className="mt-6">
              <div className="grid gap-4">
                {pastDonations.length > 0 ? (
                  pastDonations.map((donation) => (
                    <Card key={donation.id}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{donation.foodType}</h3>
                              {getStatusBadge(donation.status)}
                            </div>
                            
                            <div className="space-y-1 text-muted-foreground">
                              <p className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Posted: {donation.datePosted}
                              </p>
                              <p className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                {donation.location}
                              </p>
                              <p>Quantity: {donation.quantity}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-muted-foreground">No past donations yet.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;