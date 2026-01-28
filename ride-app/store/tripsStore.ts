// Zustand store with local "database" for Trips & simple add()
import { create } from "zustand";
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TripStatus = "requested" | "matched" | "en_route" | "completed" | "cancelled";
export type Role = "rider" | "driver";

export interface Place {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  role: Role;
  from: Place;
  to: Place;
  departureISO: string;
  price: number;
  seats: number;
  status: TripStatus;
  polyline?: string; // optional for maps
}

type TripsState = {
  trips: Trip[];
  seedDemo: () => void;
  add: (t: Trip) => void;
  remove: (id: string) => void;
};

const demoNow = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();

export const useTrips = create<TripsState>()(
  persist(
    (set, get) => ({
      trips: [],
      seedDemo: () => {
        if (get().trips.length) return;
        set({
          trips: [
            {
              id: "t-seeded-1",
              role: "rider",
              from: { id: "p-hfx", name: "Halifax", address: "Halifax, NS", lat: 44.6488, lng: -63.5752 },
              to:   { id: "p-dtm", name: "Dartmouth", address: "Dartmouth, NS", lat: 44.6666, lng: -63.5670 },
              departureISO: demoNow(),
              price: 9, seats: 1, status: "requested",
            },
          ],
        });
      },
  add: (t) => set(s => ({ trips: [t, ...s.trips] })),
  remove: (id) => set(s => ({ trips: s.trips.filter(tr => tr.id !== id) })),
    }),
    {
      name: 'ridesplit-trips',
      storage: {
        getItem: async (name) => {
          try {
            const value = await AsyncStorage.getItem(name);
            return value ? JSON.parse(value) : null;
          } catch (error) {
            console.error('TripsStore getItem error:', error);
            return null;
          }
        },
        setItem: async (name, value) => {
          try {
            await AsyncStorage.setItem(name, JSON.stringify(value));
          } catch (error) {
            console.error('TripsStore setItem error:', error);
          }
        },
        removeItem: async (name) => {
          try {
            await AsyncStorage.removeItem(name);
          } catch (error) {
            console.error('TripsStore removeItem error:', error);
          }
        },
      },
    }
  )
);
