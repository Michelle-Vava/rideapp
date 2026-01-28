import { useState, useEffect } from 'react';
import { User, Ride, Trip, UserProfile, RideStatus } from './types';

// Mock current user
const CURRENT_USER_ID: string = 'user-1';

// Beta users
const betaUsers: User[] = [
  {
    id: 'user-1',
    name: 'Beta Passenger',
    rating: 4.8,
    isVerified: true,
    avatar: '👤',
  },
  {
    id: 'user-2',
    name: 'Sarah Chen',
    rating: 4.9,
    isVerified: true,
    avatar: '👩‍💼',
  },
  {
    id: 'user-3',
    name: 'Mike Rodriguez',
    rating: 4.7,
    isVerified: false,
    avatar: '👨‍💻',
  },
  {
    id: 'user-4',
    name: 'Emma Wilson',
    rating: 4.8,
    isVerified: true,
    avatar: '👩‍🎓',
  },
];

// Beta rides
const createBetaRides = (): Ride[] => [
  {
    id: 'ride-1',
    driverId: 'user-2',
    driver: betaUsers[1],
    origin: 'Downtown',
    destination: 'University',
    departureTime: '2025-10-13T08:30:00',
    totalSeats: 4,
    availableSeats: 2,
    price: 12,
    status: 'active',
    distance: '8.5 km',
    duration: '25 min',
    passengers: [betaUsers[0]],
    createdAt: '2025-10-12T10:00:00',
  },
  {
    id: 'ride-2',
    driverId: 'user-3',
    driver: betaUsers[2],
    origin: 'Airport',
    destination: 'Downtown',
    departureTime: '2025-10-13T14:15:00',
    totalSeats: 3,
    availableSeats: 1,
    price: 18,
    status: 'active',
    distance: '15.2 km',
    duration: '35 min',
    passengers: [betaUsers[3]],
    createdAt: '2025-10-12T09:30:00',
  },
  {
    id: 'ride-3',
    driverId: 'user-4',
    driver: betaUsers[3],
    origin: 'Mall',
    destination: 'Beach',
    departureTime: '2025-10-14T16:00:00',
    totalSeats: 4,
    availableSeats: 4,
    price: 8,
    status: 'active',
    distance: '12.8 km',
    duration: '30 min',
    passengers: [],
    createdAt: '2025-10-12T11:15:00',
  },
  {
    id: 'ride-4',
    driverId: 'user-2',
    driver: betaUsers[1],
    origin: 'Train Station',
    destination: 'University',
    departureTime: '2025-10-15T07:45:00',
    totalSeats: 4,
    availableSeats: 3,
    price: 10,
    status: 'active',
    distance: '6.3 km',
    duration: '20 min',
    passengers: [],
    createdAt: '2025-10-12T08:45:00',
  },
];

// Global state
let ridesState: Ride[] = createBetaRides();
let tripsState: Trip[] = [];
let profileState: UserProfile = {
  user: betaUsers[0],
  theme: 'system',
  sosMessage: 'Emergency! Please call me immediately.',
  safetyContacts: [
    { id: 'contact-1', name: 'Emergency Contact', phone: '+1-555-0123' },
  ],
};

// State update listeners
const listeners: (() => void)[] = [];

function notifyListeners() {
  listeners.forEach(fn => fn());
}

// Store functions
export function useRideStore() {
  const [rides, setRides] = useState(ridesState);

  useEffect(() => {
    const listener = () => setRides([...ridesState]);
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return {
    rides,
    addRide: (ride: Omit<Ride, 'id' | 'createdAt'>) => {
      const newRide: Ride = {
        ...ride,
        id: `ride-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      ridesState.push(newRide);
      notifyListeners();
      return newRide;
    },
    updateRide: (id: string, updates: Partial<Ride>) => {
      const index = ridesState.findIndex(r => r.id === id);
      if (index > -1) {
        ridesState[index] = { ...ridesState[index], ...updates };
        notifyListeners();
      }
    },
    joinRide: (rideId: string, userId: string) => {
      const ride = ridesState.find(r => r.id === rideId);
      const user = betaUsers.find(u => u.id === userId);
      if (ride && user && ride.availableSeats > 0) {
        ride.passengers.push(user);
        ride.availableSeats -= 1;
        
        // Add to trips
        const trip: Trip = {
          id: `trip-${Date.now()}`,
          rideId,
          ride,
          userId,
          role: 'passenger',
          status: 'requested',
          joinedAt: new Date().toISOString(),
        };
        tripsState.push(trip);
        notifyListeners();
        return true;
      }
      return false;
    },
    leaveRide: (rideId: string, userId: string) => {
      const ride = ridesState.find(r => r.id === rideId);
      if (ride) {
        ride.passengers = ride.passengers.filter(p => p.id !== userId);
        ride.availableSeats += 1;
        tripsState = tripsState.filter(t => !(t.rideId === rideId && t.userId === userId));
        notifyListeners();
      }
    },
    refreshRides: () => {
      // Simulate fresh data with random seat changes
      ridesState = ridesState.map(ride => ({
        ...ride,
        availableSeats: Math.max(0, Math.min(
          ride.totalSeats - ride.passengers.length,
          ride.availableSeats + (Math.random() > 0.5 ? 1 : -1)
        )),
      }));
      notifyListeners();
    },
  };
}

export function useTripsStore() {
  const [trips, setTrips] = useState(tripsState);

  useEffect(() => {
    const listener = () => setTrips([...tripsState]);
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return {
    trips,
    userTrips: trips.filter(t => t.userId === CURRENT_USER_ID),
    advanceStatus: (tripId: string) => {
      const trip = tripsState.find(t => t.id === tripId);
      if (trip) {
        const statusFlow: RideStatus[] = ['requested', 'matched', 'en_route', 'completed'];
        const currentIndex = statusFlow.indexOf(trip.status);
        if (currentIndex < statusFlow.length - 1) {
          trip.status = statusFlow[currentIndex + 1];
          notifyListeners();
        }
      }
    },
  };
}

export function useProfileStore() {
  const [profile, setProfile] = useState(profileState);

  useEffect(() => {
    const listener = () => setProfile({ ...profileState });
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return {
    profile,
    updateProfile: (updates: Partial<UserProfile>) => {
      profileState = { ...profileState, ...updates };
      notifyListeners();
    },
    addSafetyContact: (contact: Omit<typeof profileState.safetyContacts[0], 'id'>) => {
      const newContact = {
        ...contact,
        id: `contact-${Date.now()}`,
      };
      profileState.safetyContacts.push(newContact);
      notifyListeners();
    },
    removeSafetyContact: (id: string) => {
      profileState.safetyContacts = profileState.safetyContacts.filter(c => c.id !== id);
      notifyListeners();
    },
  };
}

export function getCurrentUserId() {
  return CURRENT_USER_ID;
}

export function switchDemoUser() {
  const isDriver = CURRENT_USER_ID === 'user-2';
  // This would require more complex state management in a real app
  // For now, just return the opposite user type
  return isDriver ? betaUsers[0] : betaUsers[1];
}