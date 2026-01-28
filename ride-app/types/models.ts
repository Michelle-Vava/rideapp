// types/models.ts
export type UUID = string;

export type Ride = {
  id: UUID;
  origin: string;
  destination: string;
  // Optional precise coordinates for better map previews
  originLat?: number;
  originLng?: number;
  destLat?: number;
  destLng?: number;
  dateISO: string;         // "2025-10-11T14:30:00Z"
  seatsTotal: number;
  seatsLeft: number;
  price: number;           // per seat
  distanceKm?: number;
  driver: { id: UUID; name: string; rating: number; verified: boolean };
  status: "open" | "requested" | "matched" | "enroute" | "completed" | "cancelled";
  saved?: boolean;         // user favorited
  passengers?: Array<{ id: UUID; name: string; rating: number; phone?: string }>;
  pendingRequests?: Array<{ id: UUID; name: string; rating: number; phone?: string }>; // for driver approvals
  // Enhanced optional metadata for richer UI
  vehicle?: { make: string; model: string; color: string; plate?: string };
  amenities?: Array<'pet' | 'ac' | 'music' | 'luggage'>;
  durationMin?: number;          // estimated duration in minutes
  carbonSavingKg?: number;       // estimated CO2 saved compared to solo drive
  ratingsCount?: number;         // driver ratings count
  policy?: RidePolicy;           // driver rules/policy for this ride
  // Transaction + reputation (local demo fields)
  payment?: { fareTotal?: number; status?: 'unpaid' | 'paid'; method?: 'card' | 'cash' | 'demo'; timestamp?: string };
  ratingStatus?: 'none' | 'pending' | 'complete';
  passengerRated?: boolean;
  driverRated?: boolean;
};

export type RidePolicy = {
  waitMins: 5 | 10;
  cancelHrs: 2 | 12 | 24;
  luggage: boolean;
  music?: boolean;
  talkative?: 'quiet' | 'chatty';
};

export type SavedRoute = {
  id: UUID;
  name: string;            // "SF → SJ weekdays"
  origin: string;
  destination: string;
  days: number[];          // [1..7]
  timeWindow?: "Morning" | "Midday" | "Evening" | "Anytime";
  minSeats?: number;
  maxPrice?: number;
};

export type Profile = {
  id: UUID;
  name: string;
  avatarUrl?: string;
  verified: boolean;
  theme: "system" | "light" | "dark";
  sosMessage: string;
  safetyContacts: Array<{ name: string; phone?: string; email?: string }>;
  bio?: string;
  phone?: string;
};

export type AppState = {
  rides: Ride[];
  myRequests: Record<UUID, "requested" | "matched" | "cancelled">; // by ride id
  savedRoutes: SavedRoute[];
  profile: Profile;
  seedVersion: number;    // for reseeding demo data
};

export enum FilterTimeSpan {
  Any = 'any',
  Day = 'day',
  TwoDays = 'twodays',
  Week = 'week'
}

export type Filters = {
  query?: string;                // matches origin/destination
  time: FilterTimeSpan;          // limit to upcoming week or any
  minSeats?: number;
  maxPrice?: number;
  verifiedOnly?: boolean;
};