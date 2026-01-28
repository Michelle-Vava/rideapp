// User types
export interface User {
  id: string;
  name: string;
  avatar?: string;
  rating: number;
  isVerified: boolean;
  phone?: string;
  bio?: string;
}

// Ride types
export type RideStatus = 'active' | 'requested' | 'matched' | 'en_route' | 'completed' | 'cancelled';

export interface Ride {
  id: string;
  driverId: string;
  driver: User;
  origin: string;
  destination: string;
  departureTime: string;
  totalSeats: number;
  availableSeats: number;
  price: number;
  status: RideStatus;
  distance?: string;
  duration?: string;
  passengers: User[];
  createdAt: string;
}

// Trip types (for user's rides - as passenger or driver)
export interface Trip {
  id: string;
  rideId: string;
  ride: Ride;
  userId: string;
  role: 'driver' | 'passenger';
  status: RideStatus;
  joinedAt?: string;
}

// Profile settings
export interface UserProfile {
  user: User;
  theme: 'system' | 'light' | 'dark';
  sosMessage: string;
  safetyContacts: SafetyContact[];
}

export interface SafetyContact {
  id: string;
  name: string;
  phone: string;
}

// Filter types
export interface FilterOptions {
  dateRange: 'today' | 'week' | 'month';
  minSeats: number;
  maxPrice: number;
  verified: boolean;
}

// Create ride form types
export interface CreateRideForm {
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  totalSeats: number;
  price: number;
  notes?: string;
}