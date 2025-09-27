// Shared donation data store
export interface Donation {
  id: string;
  donor: string;
  foodType: string;
  quantity: string;
  unit: string;
  pickupLocation: string;
  urgency: string;
  description?: string;
  photoUrl?: string;
  status: 'available' | 'taken';
  timePosted: string;
  expiryTime: string;
  isNew: boolean;
  anonymous: boolean;
}

class DonationStore {
  private donations: Donation[] = [];
  private listeners: (() => void)[] = [];

  // Get all donations
  getDonations(): Donation[] {
    return [...this.donations];
  }

  // Add a new donation
  addDonation(donation: Omit<Donation, 'id' | 'timePosted' | 'expiryTime' | 'isNew' | 'status'>): Donation {
    const newDonation: Donation = {
      ...donation,
      id: Date.now().toString(),
      timePosted: 'Just now',
      expiryTime: this.calculateExpiryTime(donation.urgency),
      isNew: true,
      status: 'available'
    };

    this.donations.unshift(newDonation); // Add to beginning
    this.notifyListeners();
    return newDonation;
  }

  // Update donation status
  updateDonationStatus(id: string, status: 'available' | 'taken'): void {
    const donation = this.donations.find(d => d.id === id);
    if (donation) {
      donation.status = status;
      donation.isNew = false;
      this.notifyListeners();
    }
  }

  // Remove donation
  removeDonation(id: string): void {
    this.donations = this.donations.filter(d => d.id !== id);
    this.notifyListeners();
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  // Calculate expiry time based on urgency
  private calculateExpiryTime(urgency: string): string {
    switch (urgency) {
      case 'immediate':
        return '1 hour';
      case 'few-hours':
        return '4 hours';
      case 'today':
        return '8 hours';
      default:
        return '4 hours';
    }
  }

  // Get donations by status
  getAvailableDonations(): Donation[] {
    return this.donations.filter(d => d.status === 'available');
  }

  // Get donations by donor (for donation management)
  getDonationsByDonor(donorName: string): Donation[] {
    return this.donations.filter(d => d.donor === donorName);
  }
}

// Create singleton instance
export const donationStore = new DonationStore();

// Initialize with some mock data
const mockDonations: Omit<Donation, 'id' | 'timePosted' | 'expiryTime' | 'isNew' | 'status'>[] = [
  {
    donor: "Sunshine Restaurant",
    foodType: "Vegetarian Meals",
    quantity: "20",
    unit: "portions",
    pickupLocation: "Downtown Plaza, 0.5 km away",
    urgency: "immediate",
    description: "Fresh vegetarian meals prepared this morning",
    photoUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop",
    anonymous: false
  },
  {
    donor: "Anonymous Donor",
    foodType: "Fresh Bread & Pastries",
    quantity: "15",
    unit: "loaves",
    pickupLocation: "Baker Street, 1.2 km away",
    urgency: "few-hours",
    description: "Freshly baked bread and pastries",
    photoUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop",
    anonymous: true
  },
  {
    donor: "Green Grocery Store",
    foodType: "Fresh Vegetables",
    quantity: "5",
    unit: "kg",
    pickupLocation: "Market Square, 0.8 km away",
    urgency: "today",
    description: "Mixed fresh vegetables from today's harvest",
    photoUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop",
    anonymous: false
  },
  {
    donor: "Community Kitchen",
    foodType: "Pasta with Vegetables",
    quantity: "12",
    unit: "portions",
    pickupLocation: "147 Birch Street, Restaurant Row",
    urgency: "immediate",
    description: "Fresh pasta with seasonal vegetables",
    photoUrl: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop",
    anonymous: false
  },
  {
    donor: "Local Bakery",
    foodType: "Sandwich Platters",
    quantity: "40",
    unit: "pieces",
    pickupLocation: "987 Cedar Lane, Office Complex",
    urgency: "few-hours",
    description: "Fresh sandwich platters for office lunch",
    photoUrl: "https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=400&h=300&fit=crop",
    anonymous: false
  },
  {
    donor: "Health Center",
    foodType: "Fresh Fruit Salad",
    quantity: "25",
    unit: "portions",
    pickupLocation: "456 Oak Street, Health Center",
    urgency: "today",
    description: "Mixed fresh fruit salad with seasonal fruits",
    photoUrl: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=400&h=300&fit=crop",
    anonymous: false
  }
];

// Add mock data to store
mockDonations.forEach(donation => {
  donationStore.addDonation(donation);
});

