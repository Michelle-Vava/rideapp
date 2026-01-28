import { create } from 'zustand';

export type Place = { id: string; name: string; lat: number; lng: number; type?: 'home' | 'work' | 'fav' | 'recent' };

export type DraftRide = {
  from?: Place;
  to?: Place;
  when?: Date;
  seats?: number;
  price?: number;
  policy?: { waitMins: 5 | 10; luggage: boolean; cancelHrs: 2 | 12 | 24; music?: boolean; talkative?: 'quiet' | 'chatty' };
  repeat?: 'once' | 'weekdays' | 'custom';
};

type CreateRideStore = {
  draft: DraftRide;
  set: (p: Partial<DraftRide>) => void;
  reset: () => void;
};

const defaultDraft: DraftRide = {
  seats: 3,
  policy: { waitMins: 5, luggage: false, cancelHrs: 12, music: true, talkative: 'quiet' },
  repeat: 'once',
};

export const useCreateRide = create<CreateRideStore>((set) => ({
  draft: { ...defaultDraft },
  set: (p) => set((s) => ({ draft: { ...s.draft, ...p } })),
  reset: () => set({ draft: { ...defaultDraft } }),
}));
