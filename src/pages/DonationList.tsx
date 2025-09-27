import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Camera, Upload, Star, Heart } from "lucide-react";

interface Donation {
  id: string;
  food_type: string;
  quantity: string;
  location: string;
  status: 'Available' | 'Taken';
  photo_url?: string;
  created_at: string;
  donor_id?: string;
}

interface ImpactStory {
  id: string;
  donation_id: string;
  ngo_id?: string;
  title?: string;
  description?: string;
  media_url?: string;
  review?: string;
  tags?: string[];
  created_at: string;
}

export default function DonationList() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [impactStories, setImpactStories] = useState<ImpactStory[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingDonationId, setUploadingDonationId] = useState<string | null>(null);
  const [isImpactDialogOpen, setIsImpactDialogOpen] = useState(false);
  const [selectedDonationId, setSelectedDonationId] = useState<string | null>(null);
  const [impactForm, setImpactForm] = useState({
    title: '',
    description: '',
    review: '',
    ngoName: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    // Mock data for now - will connect to real database once types are available
    setDonations([
      {
        id: '1',
        food_type: 'Fresh Vegetables',
        quantity: '5 kg',
        location: '123 Main St',
        status: 'Available',
        photo_url: undefined,
        created_at: new Date().toISOString(),
        donor_id: 'donor1'
      },
      {
        id: '2',
        food_type: 'Bread & Pastries',
        quantity: '20 pieces',
        location: '456 Oak Ave',
        status: 'Taken',
        photo_url: undefined,
        created_at: new Date().toISOString(),
        donor_id: 'donor2'
      }
    ]);

    setImpactStories([
      {
        id: '1',
        donation_id: '2',
        title: 'Community Meal Success',
        description: 'Thanks to this bread donation, we were able to serve 50 meals to families in need.',
        review: 'Food quality was excellent - fresh and well-packaged.',
        tags: ['50 meals served'],
        created_at: new Date().toISOString()
      }
    ]);
  }, []);

  const handlePhotoUpload = async (donationId: string) => {
    if (!selectedFile) return;

    setUploadingDonationId(donationId);
    
    try {
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create a fake URL for demo
      const fakeUrl = URL.createObjectURL(selectedFile);
      
      // Update the donation with the photo
      setDonations(prev => prev.map(donation => 
        donation.id === donationId 
          ? { ...donation, photo_url: fakeUrl }
          : donation
      ));

      toast({
        title: "Success",
        description: "Photo uploaded successfully!"
      });

      setSelectedFile(null);
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Error",
        description: "Failed to upload photo",
        variant: "destructive"
      });
    } finally {
      setUploadingDonationId(null);
    }
  };

  const markAsTaken = async (donationId: string) => {
    try {
      setDonations(prev => prev.map(donation =>
        donation.id === donationId 
          ? { ...donation, status: 'Taken' as const }
          : donation
      ));

      toast({
        title: "Success",
        description: "Donation marked as taken"
      });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive"
      });
    }
  };

  const createImpactStory = async () => {
    if (!selectedDonationId) return;

    try {
      const newStory: ImpactStory = {
        id: Date.now().toString(),
        donation_id: selectedDonationId,
        title: impactForm.title,
        description: impactForm.description,
        review: impactForm.review,
        tags: ['50 meals served'], // Example impact badge
        created_at: new Date().toISOString()
      };

      setImpactStories(prev => [newStory, ...prev]);

      toast({
        title: "Success",
        description: "Impact story created! Donor has been notified."
      });

      setIsImpactDialogOpen(false);
      setImpactForm({ title: '', description: '', review: '', ngoName: '' });
    } catch (error) {
      console.error('Error creating impact story:', error);
      toast({
        title: "Error",
        description: "Failed to create impact story",
        variant: "destructive"
      });
    }
  };

  const getDonationByStory = (donationId: string) => {
    return donations.find(d => d.id === donationId);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Donation Management</h1>
          <p className="text-muted-foreground">Manage your donations and view impact stories</p>
        </div>

        {/* Donations Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Active Donations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donations.map((donation) => (
              <Card key={donation.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{donation.food_type}</CardTitle>
                    <Badge 
                      variant={donation.status === 'Available' ? 'default' : 'secondary'}
                      className="flex items-center gap-1"
                    >
                      <span className={donation.status === 'Available' ? 'text-green-500' : 'text-red-500'}>
                        {donation.status === 'Available' ? '🟢' : '🔴'}
                      </span>
                      {donation.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Photo Section */}
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                    {donation.photo_url ? (
                      <img 
                        src={donation.photo_url} 
                        alt="Food donation"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No photo</p>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="space-y-2">
                    <p className="text-sm"><strong>Quantity:</strong> {donation.quantity}</p>
                    <p className="text-sm flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {donation.location}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        className="text-sm"
                      />
                      <Button
                        size="sm"
                        onClick={() => handlePhotoUpload(donation.id)}
                        disabled={!selectedFile || uploadingDonationId === donation.id}
                      >
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    {donation.status === 'Available' && (
                      <Button
                        onClick={() => markAsTaken(donation.id)}
                        variant="outline"
                        className="w-full"
                      >
                        Mark as Taken
                      </Button>
                    )}

                    {donation.status === 'Taken' && (
                      <Dialog open={isImpactDialogOpen} onOpenChange={setIsImpactDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            onClick={() => setSelectedDonationId(donation.id)}
                            className="w-full"
                          >
                            Create Impact Story
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Create Impact Story</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Input
                              placeholder="NGO Name"
                              value={impactForm.ngoName}
                              onChange={(e) => setImpactForm({ ...impactForm, ngoName: e.target.value })}
                            />
                            <Input
                              placeholder="Story Title"
                              value={impactForm.title}
                              onChange={(e) => setImpactForm({ ...impactForm, title: e.target.value })}
                            />
                            <Textarea
                              placeholder="Impact Description"
                              value={impactForm.description}
                              onChange={(e) => setImpactForm({ ...impactForm, description: e.target.value })}
                            />
                            <Textarea
                              placeholder="Food Quality Review (optional)"
                              value={impactForm.review}
                              onChange={(e) => setImpactForm({ ...impactForm, review: e.target.value })}
                            />
                            <Button onClick={createImpactStory} className="w-full">
                              Create Story
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Impact Stories Section */}
        <div>
          <h2 className="text-2xl font-semibold text-foreground mb-6">Impact Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {impactStories.map((story) => {
              const donation = getDonationByStory(story.donation_id || '');
              return (
                <Card key={story.id} className="overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{story.title}</CardTitle>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        Impact
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Media Thumbnail */}
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      {story.media_url ? (
                        <img 
                          src={story.media_url} 
                          alt="Impact story"
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <div className="text-center">
                          <Star className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">Impact Story</p>
                        </div>
                      )}
                    </div>

                    {/* Story Details */}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">{story.description}</p>
                      {donation && (
                        <p className="text-xs text-muted-foreground">
                          Original donation: {donation.food_type}
                        </p>
                      )}
                      {story.tags && story.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {story.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {story.review && (
                        <div className="mt-2 p-2 bg-muted rounded">
                          <p className="text-xs font-medium">Quality Review:</p>
                          <p className="text-sm">{story.review}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}