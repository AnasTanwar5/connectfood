import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Camera, Upload, Star, Heart, Users, CheckCircle, AlertCircle, Plus, Play, Pause, Volume2, VolumeX } from "lucide-react";
import { donationStore, Donation as StoreDonation } from "@/utils/donationStore";
import { uploadMediaWithFallback, generateVideoThumbnail } from "@/utils/mediaUtils";

interface Donation {
  id: string;
  foodType: string;
  quantity: string;
  location: string;
  status: 'Available' | 'Taken';
  photoUrl?: string;
  createdAt: string;
  donorId?: string;
}

interface ImpactStory {
  id: string;
  donationId: string;
  ngoName: string;
  title: string;
  description: string;
  mediaUrl?: string;
  review?: string;
  tags: string[];
  createdAt: string;
}

export default function DonationManagement() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [impactStories, setImpactStories] = useState<ImpactStory[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingDonationId, setUploadingDonationId] = useState<string | null>(null);
  const [isImpactDialogOpen, setIsImpactDialogOpen] = useState(false);
  const [selectedDonationId, setSelectedDonationId] = useState<string | null>(null);
  const [impactForm, setImpactForm] = useState({
    ngoName: '',
    title: '',
    description: '',
    review: ''
  });
  const [isPostStoryDialogOpen, setIsPostStoryDialogOpen] = useState(false);
  const [storyMedia, setStoryMedia] = useState<File | null>(null);
  const [storyMediaPreview, setStoryMediaPreview] = useState<string | null>(null);
  const [storyMediaType, setStoryMediaType] = useState<'image' | 'video' | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [newStoryForm, setNewStoryForm] = useState({
    ngoName: '',
    title: '',
    description: '',
    donationId: ''
  });
  const [selectedImpactStory, setSelectedImpactStory] = useState<ImpactStory | null>(null);
  const [isViewStoryDialogOpen, setIsViewStoryDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load donations from store
    const loadDonations = () => {
      const allDonations = donationStore.getDonations();
      // Convert store donations to component format
      const convertedDonations = allDonations.map((storeDonation: StoreDonation) => ({
        id: storeDonation.id,
        foodType: storeDonation.foodType,
        quantity: `${storeDonation.quantity} ${storeDonation.unit}`,
        location: storeDonation.pickupLocation,
        status: (storeDonation.status === 'available' ? 'Available' : 'Taken') as 'Available' | 'Taken',
        photoUrl: storeDonation.photoUrl,
        createdAt: storeDonation.timePosted,
        donorId: storeDonation.donor
      }));
      setDonations(convertedDonations);
    };

    // Load initial data
    loadDonations();

    // Subscribe to changes
    const unsubscribe = donationStore.subscribe(loadDonations);

    return () => unsubscribe();
  }, []);

  // Keep mock impact stories for now
  useEffect(() => {
    setImpactStories([
      {
        id: '1',
        donationId: '4',
        ngoName: 'Sunshine Children Center',
        title: 'Healthy Nutrition for Children',
        description: 'Your fresh fruit salad donation provided essential vitamins to 25 children at our daycare center. The kids were thrilled to have such nutritious and delicious snacks!',
        mediaUrl: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=400&h=300&fit=crop',
        review: 'The fruits were incredibly fresh and perfectly ripe. Excellent quality donation that made a real difference.',
        tags: ['25 children fed', 'Healthy nutrition', 'Daycare center'],
        createdAt: '2025-09-26'
      },
      {
        id: '2',
        donationId: '5',
        ngoName: 'Hope Emergency Shelter',
        title: 'Emergency Shelter Meal Program',
        description: 'This hearty rice and dal donation fed 30 people at our emergency shelter during a particularly busy night. Your generosity provided comfort to families in need.',
        mediaUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
        review: 'Perfect home-cooked taste. The portions were generous and everyone felt satisfied. Thank you!',
        tags: ['30 people served', 'Emergency shelter', 'Comfort food'],
        createdAt: '2025-09-25'
      },
      {
        id: '3',
        donationId: '6',
        ngoName: 'Community Food Bank',
        title: 'Fresh Vegetables Distribution',
        description: 'The fresh vegetables from your donation helped feed 50 families in our community. Many children got their first taste of fresh, organic produce.',
        mediaUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop',
        review: 'Outstanding quality vegetables. The families were so grateful for the fresh produce.',
        tags: ['50 families helped', 'Fresh produce', 'Community support'],
        createdAt: '2025-09-24'
      },
      {
        id: '4',
        donationId: '7',
        ngoName: 'Senior Care Center',
        title: 'Warm Meals for Seniors',
        description: 'Your pasta donation provided warm, nutritious meals to 40 elderly residents. The seniors especially appreciated the home-cooked taste.',
        mediaUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop',
        review: 'Delicious pasta that reminded our residents of home-cooked meals.',
        tags: ['40 seniors fed', 'Warm meals', 'Senior care'],
        createdAt: '2025-09-23'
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
          ? { ...donation, photoUrl: fakeUrl }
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
      // Update in store
      donationStore.updateDonationStatus(donationId, 'taken');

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
        donationId: selectedDonationId,
        ngoName: impactForm.ngoName,
        title: impactForm.title,
        description: impactForm.description,
        review: impactForm.review,
        tags: ['Impact story'], // Example impact badge
        createdAt: new Date().toISOString()
      };

      setImpactStories(prev => [newStory, ...prev]);

      toast({
        title: "Success",
        description: "Impact story created! Donor has been notified."
      });

      setIsImpactDialogOpen(false);
      setImpactForm({ ngoName: '', title: '', description: '', review: '' });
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

  // Handle viewing impact story
  const handleViewImpactStory = (story: ImpactStory) => {
    setSelectedImpactStory(story);
    setIsViewStoryDialogOpen(true);
  };

  // Handle media file selection for impact story
  const handleStoryMediaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setStoryMedia(file);
      
      // Determine if it's image or video
      if (file.type.startsWith('image/')) {
        setStoryMediaType('image');
        const url = URL.createObjectURL(file);
        setStoryMediaPreview(url);
      } else if (file.type.startsWith('video/')) {
        setStoryMediaType('video');
        const url = URL.createObjectURL(file);
        setStoryMediaPreview(url);
      } else {
        toast({
          title: "Invalid file type",
          description: "Please select an image or video file",
          variant: "destructive"
        });
      }
    }
  };

  // Remove selected media
  const removeStoryMedia = () => {
    setStoryMedia(null);
    if (storyMediaPreview) {
      URL.revokeObjectURL(storyMediaPreview);
    }
    setStoryMediaPreview(null);
    setStoryMediaType(null);
    setIsVideoPlaying(false);
    setIsVideoMuted(false);
  };

  // Handle video play/pause
  const toggleVideoPlay = () => {
    setIsVideoPlaying(!isVideoPlaying);
  };

  // Handle video mute/unmute
  const toggleVideoMute = () => {
    setIsVideoMuted(!isVideoMuted);
  };

  // Post new impact story
  const postImpactStory = async () => {
    if (!newStoryForm.ngoName || !newStoryForm.title || !newStoryForm.description) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      // Upload media with fallback to base64
      let mediaUrl: string | undefined;
      if (storyMedia) {
        try {
          mediaUrl = await uploadMediaWithFallback(storyMedia);
        } catch (error) {
          console.error('Error uploading media:', error);
          toast({
            title: "Upload Error",
            description: "Failed to upload media. Please try again.",
            variant: "destructive",
          });
          return;
        }
      }

      const newStory: ImpactStory = {
        id: Date.now().toString(),
        donationId: newStoryForm.donationId,
        ngoName: newStoryForm.ngoName,
        title: newStoryForm.title,
        description: newStoryForm.description,
        mediaUrl: mediaUrl,
        review: '',
        tags: ['New story', 'Community impact'],
        createdAt: new Date().toISOString().split('T')[0]
      };

      setImpactStories(prev => [newStory, ...prev]);

      toast({
        title: "Success",
        description: "Impact story posted successfully!"
      });

      // Reset form
      setNewStoryForm({
        ngoName: '',
        title: '',
        description: '',
        donationId: ''
      });
      removeStoryMedia();
      setIsPostStoryDialogOpen(false);
    } catch (error) {
      console.error('Error posting impact story:', error);
      toast({
        title: "Error",
        description: "Failed to post impact story",
        variant: "destructive"
      });
    }
  };

  const activeDonations = donations.filter(d => d.status === 'Available');
  const takenDonations = donations.filter(d => d.status === 'Taken');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Donation Management</h1>
          <p className="text-muted-foreground">Connect donors with NGOs through food sharing</p>
        </div>

        {/* Active Donations Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-foreground">Active Donations</h2>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>{activeDonations.length} Available</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeDonations.map((donation) => (
              <Card key={donation.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{donation.foodType}</CardTitle>
                    <Badge 
                      variant="default"
                      className="flex items-center gap-1 bg-green-100 text-green-800"
                    >
                      <span className="text-green-500">🟢</span>
                      Available
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{donation.createdAt}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Photo Section */}
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                    {donation.photoUrl ? (
                      <img 
                        src={donation.photoUrl} 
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
                    
                    <Button
                      onClick={() => markAsTaken(donation.id)}
                      variant="outline"
                      className="w-full"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Taken
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Impact Stories Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-foreground">Impact Stories</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Heart className="w-4 h-4" />
                <span>{impactStories.length} Stories</span>
              </div>
              <Dialog open={isPostStoryDialogOpen} onOpenChange={setIsPostStoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Post Impact Story
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Post Impact Story</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6">
                    {/* NGO Name */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">NGO/Organization Name *</label>
                      <Input
                        placeholder="Enter your organization name"
                        value={newStoryForm.ngoName}
                        onChange={(e) => setNewStoryForm(prev => ({ ...prev, ngoName: e.target.value }))}
                      />
                    </div>

                    {/* Story Title */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Story Title *</label>
                      <Input
                        placeholder="Enter a compelling title for your story"
                        value={newStoryForm.title}
                        onChange={(e) => setNewStoryForm(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>

                    {/* Story Description */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Story Description *</label>
                      <Textarea
                        placeholder="Describe the impact of the donation and how it helped your community..."
                        className="min-h-[120px]"
                        value={newStoryForm.description}
                        onChange={(e) => setNewStoryForm(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>

                    {/* Media Upload */}
                    <div className="space-y-4">
                      <label className="text-sm font-medium">Photo/Video (Optional)</label>
                      
                      {/* Media Preview */}
                      {storyMediaPreview && (
                        <div className="relative">
                          {storyMediaType === 'image' ? (
                            <img 
                              src={storyMediaPreview} 
                              alt="Story media preview" 
                              className="w-full h-64 object-cover rounded-lg border"
                            />
                          ) : (
                            <div className="relative">
                              <video 
                                src={storyMediaPreview}
                                className="w-full h-64 object-cover rounded-lg border"
                                controls={false}
                                muted={isVideoMuted}
                                onPlay={() => setIsVideoPlaying(true)}
                                onPause={() => setIsVideoPlaying(false)}
                                ref={(video) => {
                                  if (video) {
                                    video.muted = isVideoMuted;
                                    if (isVideoPlaying) {
                                      video.play();
                                    } else {
                                      video.pause();
                                    }
                                  }
                                }}
                              />
                              {/* Video Controls Overlay */}
                              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/50 rounded-lg p-2">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={toggleVideoPlay}
                                  className="bg-white/20 hover:bg-white/30"
                                >
                                  {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={toggleVideoMute}
                                  className="bg-white/20 hover:bg-white/30"
                                >
                                  {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                </Button>
                              </div>
                              {/* Video Thumbnail Indicator */}
                              <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                <Play className="w-3 h-3" />
                                Video
                              </div>
                            </div>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2"
                            onClick={removeStoryMedia}
                          >
                            <AlertCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      )}

                      {/* File Input */}
                      <div className="flex gap-2">
                        <Input
                          type="file"
                          accept="image/*,video/*"
                          onChange={handleStoryMediaChange}
                          className="flex-1"
                        />
                        {storyMedia && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={removeStoryMedia}
                          >
                            <AlertCircle className="h-4 w-4 mr-2" />
                            Remove
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Upload a photo or video to showcase the impact of your donation
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                      <Button 
                        onClick={postImpactStory}
                        className="flex-1"
                        disabled={!newStoryForm.ngoName || !newStoryForm.title || !newStoryForm.description}
                      >
                        Post Story
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setIsPostStoryDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {impactStories.map((story) => {
              const donation = getDonationByStory(story.donationId);
              return (
                <Card key={story.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleViewImpactStory(story)}>
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{story.title}</CardTitle>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        Impact
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{story.createdAt}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Media Thumbnail */}
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden relative">
                      {story.mediaUrl ? (
                        <>
                          {/* Check if it's a video by URL or base64 */}
                          {story.mediaUrl.includes('video') || story.mediaUrl.startsWith('data:video/') || 
                           story.mediaUrl.includes('.mp4') || story.mediaUrl.includes('.webm') || 
                           story.mediaUrl.includes('.mov') || story.mediaUrl.includes('.avi') ? (
                            <div className="relative w-full h-full">
                              <video 
                                src={story.mediaUrl}
                                className="w-full h-full object-cover"
                                muted
                                preload="metadata"
                              />
                              {/* Video Play Button Overlay */}
                              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                <div className="bg-white/90 rounded-full p-3">
                                  <Play className="w-6 h-6 text-gray-800" />
                                </div>
                              </div>
                              {/* Video Indicator */}
                              <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                <Play className="w-3 h-3" />
                                Video
                              </div>
                            </div>
                          ) : (
                            <img 
                              src={story.mediaUrl} 
                              alt="Impact story"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </>
                      ) : (
                        <div className="text-center">
                          <Star className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">Impact Story</p>
                        </div>
                      )}
                    </div>

                    {/* Story Details */}
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-primary">{story.ngoName}</p>
                      <p className="text-sm text-muted-foreground">{story.description}</p>
                      {donation && (
                        <p className="text-xs text-muted-foreground">
                          Original donation: {donation.foodType}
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
                        <div className="mt-2 p-2 bg-muted rounded border-l-4 border-green-500">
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

        {/* Impact Story View Dialog */}
        <Dialog open={isViewStoryDialogOpen} onOpenChange={setIsViewStoryDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedImpactStory?.title}</DialogTitle>
            </DialogHeader>
            {selectedImpactStory && (
              <div className="space-y-6">
                {/* Media Display */}
                {selectedImpactStory.mediaUrl && (
                  <div className="relative">
                    {selectedImpactStory.mediaUrl.includes('video') || selectedImpactStory.mediaUrl.startsWith('data:video/') || 
                     selectedImpactStory.mediaUrl.includes('.mp4') || selectedImpactStory.mediaUrl.includes('.webm') || 
                     selectedImpactStory.mediaUrl.includes('.mov') || selectedImpactStory.mediaUrl.includes('.avi') ? (
                      <video 
                        src={selectedImpactStory.mediaUrl}
                        className="w-full h-96 object-cover rounded-lg"
                        controls
                        autoPlay={false}
                        preload="metadata"
                      />
                    ) : (
                      <img 
                        src={selectedImpactStory.mediaUrl} 
                        alt="Impact story media" 
                        className="w-full h-96 object-cover rounded-lg"
                      />
                    )}
                  </div>
                )}

                {/* Story Details */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-primary">{selectedImpactStory.ngoName}</h3>
                    <p className="text-sm text-muted-foreground">{selectedImpactStory.createdAt}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Story Description</h4>
                    <p className="text-muted-foreground">{selectedImpactStory.description}</p>
                  </div>

                  {selectedImpactStory.review && (
                    <div>
                      <h4 className="font-medium mb-2">Food Quality Review</h4>
                      <p className="text-muted-foreground">{selectedImpactStory.review}</p>
                    </div>
                  )}

                  {selectedImpactStory.tags && selectedImpactStory.tags.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Impact Tags</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedImpactStory.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
