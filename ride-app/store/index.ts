// store/index.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ride, Profile, SavedRoute, Filters, UUID, FilterTimeSpan } from '../types/models';
import { notify, notifyRideConfirmed, scheduleRideLifecycle } from '../lib/notifications';

// Beta data seeding (Nova Scotia / Atlantic Canada)
import { DEMO_PLACES } from '../data/places';

// Demo mode flag: when true, state is ephemeral (no persistence) and seeded on launch.
export const DEMO_MODE = true;

// No-op storage for zustand persist to make state ephemeral in demo mode
const NoopStorage = {
  getItem: async (_name: string) => null as any,
  setItem: async (_name: string, _value: any) => {},
  removeItem: async (_name: string) => {},
};

function toRad(v: number) { return (v * Math.PI) / 180; }
function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat/2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon/2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}

const generateBetaRides = (): Ride[] => {
  const cities = DEMO_PLACES; // Halifax, Dartmouth, Wolfville, Truro, Charlottetown, etc.
  const drivers = [
    { id: 'driver1', name: 'Emma Davis', rating: 4.6, verified: true },
    { id: 'driver2', name: 'Mike Johnson', rating: 4.8, verified: true },
    { id: 'driver3', name: 'Sarah Lee', rating: 4.9, verified: true },
    { id: 'driver4', name: 'Alex Chen', rating: 4.7, verified: false },
  ];

  const rides: Ride[] = [];
  const now = new Date();

  for (let i = 0; i < 40; i++) {
  const from = cities[Math.floor(Math.random() * cities.length)];
  let to = cities[Math.floor(Math.random() * cities.length)];
    let guard = 0;
    while (to.id === from.id && guard < 5) { to = cities[Math.floor(Math.random() * cities.length)]; guard++; }

    const futureDate = new Date(now.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000);
    const driver = drivers[Math.floor(Math.random() * drivers.length)];
    const seatsTotal = Math.floor(Math.random() * 3) + 2; // 2-4 seats
    const seatsLeft = Math.floor(Math.random() * seatsTotal);
    const distanceKm = haversineKm({ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng });
    const priceBase = Math.max(10, Math.min(50, Math.round(distanceKm * 0.08))); // ~$0.08/km bounded
    const priceJitter = Math.floor(Math.random() * 6) - 3; // -3..+2

    const passengersDemo = Math.random() > 0.6 ? [
      { id: `u_${i}_1`, name: 'Ava Morgan', rating: 4.8, phone: '+1-902-555-0101' },
      { id: `u_${i}_2`, name: 'Ethan Brown', rating: 4.6, phone: '+1-902-555-0102' },
    ].slice(0, Math.max(0, seatsTotal - seatsLeft)) : undefined;

    const pendingDemo = Math.random() > 0.7 ? [
      { id: `p_${i}_1`, name: 'Noah Clark', rating: 4.5, phone: '+1-902-555-0110' },
      { id: `p_${i}_2`, name: 'Liam Wilson', rating: 4.2, phone: '+1-902-555-0111' },
    ].slice(0, Math.max(0, seatsLeft - (passengersDemo?.length || 0))) : undefined;

    rides.push({
      id: `ride_${i}`,
      origin: from.name,
      destination: to.name,
      originLat: from.lat,
      originLng: from.lng,
      destLat: to.lat,
      destLng: to.lng,
      dateISO: futureDate.toISOString(),
      seatsTotal,
      seatsLeft,
      price: Math.max(8, Math.min(45, priceBase + priceJitter)),
      distanceKm,
      driver,
      status: 'open',
      saved: Math.random() > 0.8,
      passengers: passengersDemo,
      pendingRequests: pendingDemo,
      vehicle: { make: ['Toyota','Honda','Mazda','Hyundai'][Math.floor(Math.random()*4)], model: ['Corolla','Civic','3','Elantra'][Math.floor(Math.random()*4)], color: ['Blue','White','Black','Silver'][Math.floor(Math.random()*4)] },
      amenities: ['ac','music','luggage'].filter(() => Math.random() > 0.4) as any,
      durationMin: Math.max(20, Math.round(distanceKm * 1.2)),
      carbonSavingKg: Math.round(distanceKm * 0.12),
      ratingsCount: 20 + Math.floor(Math.random()*180),
    });
  }

  return rides.sort((a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime());
};

const defaultProfile: Profile = {
  id: 'user_1',
  name: 'Beta Rider',
  verified: true,
  theme: 'dark',
  sosMessage: 'Emergency! Please call me immediately.',
  safetyContacts: [
    { name: 'Emergency Contact', phone: '+1-555-0123' },
  ],
};

type UserRole = 'passenger' | 'driver';
type PassengerTab = 'pending' | 'upcoming' | 'ongoing' | 'completed';
type DriverTab = 'requests' | 'upcoming' | 'ongoing' | 'completed';
type ChatMessage = { id: string; from: 'me' | 'driver'; text: string; at: string };

interface AppStore {
  // State
  rides: Ride[];
  myRequests: Record<UUID, "requested" | "matched" | "cancelled">;
  ratingsByRide?: Record<UUID, { stars: number; comment?: string; at: string }>;
  // Driver rates passengers per ride: rideId -> (passengerId -> stars)
  passengerRatings?: Record<UUID, Record<UUID, number>>;
  chatMessagesByRide?: Record<UUID, ChatMessage[]>;
  savedRoutes: SavedRoute[];
  profile: Profile;
  role: UserRole;
  seedVersion: number;
  firstRun: boolean;
  filters: Filters;
  recentSearches: string[];
  lastTripsTabByRole: { passenger: PassengerTab; driver: DriverTab };
  lastRoleByScreen?: { trips?: UserRole; home?: UserRole; results?: UserRole };
  // Persist last selected view mode (list/map) per role for Home screen
  lastViewModeByRole?: { passenger: 'list' | 'map'; driver: 'list' | 'map' };
  dismissedNotificationsPrompt?: boolean;
  whatsNewDismissedAt?: string | null;
  notifications: Array<{ id: string; title: string; message?: string; type?: 'info' | 'success' | 'warning'; read: boolean; createdAt: string }>;
  lastVisitedNotificationsAt?: string | null;
  notificationsSelection?: string[]; // persistent selection ids
  // Offline / sync state
  isOnline?: boolean; // network availability simulation
  pendingActions?: Array<{ id: string; type: string; payload?: any; at: string }>; // queued actions while offline
  lastSyncAt?: string | null;
  autoSeedToastShown?: boolean;
  
  // Actions
  setRides: (rides: Ride[]) => void;
  addRide: (ride: Omit<Ride, 'id'>) => UUID;
  removeRide: (id: UUID) => void;
  updateRide: (id: UUID, updates: Partial<Ride>) => void;
  requestSeat: (rideId: UUID) => void;
  requestSeats: (rideId: UUID, count: number) => void;
  cancelRequest: (rideId: UUID) => void;
  approveRequest: (rideId: UUID, userId: UUID) => void;
  denyRequest: (rideId: UUID, userId: UUID) => void;
  removePassenger: (rideId: UUID, userId: UUID) => void;
  toggleSaveRide: (rideId: UUID) => void;
  advanceStatus: (rideId: UUID) => void;
  updateProfile: (updates: Partial<Profile>) => void;
  setRole: (role: UserRole) => void;
  setLastTripsTab: (role: UserRole, tab: PassengerTab | DriverTab) => void;
  setLastRoleForScreen: (screen: 'trips' | 'home' | 'results', role: UserRole) => void;
  setLastViewMode: (role: UserRole, mode: 'list' | 'map') => void;
  dismissNotificationsPrompt: () => void;
  setRating: (rideId: UUID, stars: number, comment?: string) => void;
  ratePassenger: (rideId: UUID, passengerId: UUID, stars: number) => void;
  addChatMessage: (rideId: UUID, msg: ChatMessage) => void;
  // Transaction + reputation loop (local)
  markRideStarted: (rideId: UUID) => void;
  markRideCompleted: (rideId: UUID) => void;
  markRidePaid: (rideId: UUID, fareTotal: number, method?: 'card' | 'cash' | 'demo') => void;
  setFilters: (filters: Partial<Filters>) => void;
  addRecentSearch: (query: string) => void;
  addSavedRoute: (route: Omit<SavedRoute, 'id'>) => void;
  updateSavedRoute: (id: UUID, updates: Partial<SavedRoute>) => void;
  deleteSavedRoute: (id: UUID) => void;
  exportData: () => Promise<string>;
  resetAllData: () => void;
  reseedData: () => void;
  seedBetaData: () => Promise<void>;
  seedTripsMock: () => void;
  resetToLanding: () => void;
  clearStorage: () => Promise<void>;
  addNotification: (n: { title: string; message?: string; type?: 'info' | 'success' | 'warning' }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  removeNotification: (id: string) => void;
  seedNotificationsMock: () => void;
  setVisitedNotificationsNow: () => void;
  setNotificationsSelection: (ids: string[]) => void;
  clearNotificationsSelection: () => void;
  dismissWhatsNew: () => void;
  // Offline actions
  goOffline: () => void;
  goOnlineAndSync: () => Promise<void>;
  queueAction: (type: string, payload?: any) => void;
  setAutoSeedToastShown: () => void;
  // Demo helpers
  resetDemoData: () => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
  // In Demo Mode, seed rides immediately so every launch has fresh, believable data
  rides: DEMO_MODE ? generateBetaRides() : [],
      myRequests: {},
  ratingsByRide: {},
  passengerRatings: {},
  chatMessagesByRide: {},
      savedRoutes: [],
      profile: defaultProfile,
      role: 'passenger',
      seedVersion: 2,
      firstRun: true,
      filters: {
        time: FilterTimeSpan.Any,
      },
      recentSearches: [],
  lastTripsTabByRole: { passenger: 'pending', driver: 'requests' },
  lastRoleByScreen: { trips: 'passenger', home: 'passenger', results: 'passenger' },
  lastViewModeByRole: { passenger: 'list', driver: 'list' },
  dismissedNotificationsPrompt: false,
  whatsNewDismissedAt: null,
      notifications: [
        { id: 'n1', title: 'Ride request accepted', message: 'Your seat for Halifax → Truro is confirmed.', type: 'success', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
        { id: 'n2', title: 'New message from John', message: 'See you at the pickup spot.', type: 'info', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
        { id: 'n3', title: 'Payout sent', message: 'Your weekly earnings of $124.00 have been deposited to your account.', type: 'success', read: false, createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString() },
      ],
      lastVisitedNotificationsAt: null,
      notificationsSelection: [],
  isOnline: true,
  pendingActions: [],
  lastSyncAt: null,
  autoSeedToastShown: false,

      // Actions
      setRides: (rides) => set({ rides }),

      addRide: (rideData) => {
        const newRide: Ride = {
          ...rideData,
          id: `ride_${Date.now()}`,
        };
        set((state) => ({
          rides: [...state.rides, newRide].sort(
            (a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime()
          ),
          notifications: [
            { id: `n_${Date.now()}`, title: 'Ride created', message: `${newRide.origin} → ${newRide.destination}`, type: 'success', read: false, createdAt: new Date().toISOString() },
            ...state.notifications,
          ]
        }));
        // Fire local OS notification + schedule lifecycle reminders (non-blocking)
        try {
          notifyRideConfirmed(newRide.origin, newRide.destination);
          scheduleRideLifecycle(newRide.dateISO, newRide.origin, newRide.destination);
        } catch {}
        return newRide.id as UUID;
      },

      removeRide: (id) =>
        set((state) => ({
          rides: state.rides.filter((ride) => ride.id !== id),
        })),

      updateRide: (id, updates) =>
        set((state) => ({
          rides: state.rides.map((ride) =>
            ride.id === id ? { ...ride, ...updates } : ride
          ),
        })),

      markRideStarted: (rideId) =>
        set((state) => ({
          rides: state.rides.map(r => r.id === rideId ? { ...r, status: 'enroute' } : r)
        })),

      markRideCompleted: (rideId) =>
        set((state) => ({
          rides: state.rides.map(r => r.id === rideId ? { ...r, status: 'completed', ratingStatus: 'pending', payment: r.payment || { status: 'unpaid' } } : r)
        })),

      markRidePaid: (rideId, fareTotal, method = 'demo') =>
        set((state) => ({
          rides: state.rides.map(r => r.id === rideId ? { ...r, payment: { fareTotal, status: 'paid', method, timestamp: new Date().toISOString() } } : r)
        })),

      requestSeat: (rideId) => {
        const state = get();
        const ride = state.rides.find(r => r.id === rideId);
        if (ride && ride.seatsLeft > 0) {
          set((state) => ({
            rides: state.rides.map((r) =>
              r.id === rideId ? { ...r, seatsLeft: r.seatsLeft - 1 } : r
            ),
            myRequests: { ...state.myRequests, [rideId]: 'requested' },
          }));
        }
      },

      // New: multi-seat requests with bounds and safety
      requestSeats: (rideId, count) => {
        if (!Number.isFinite(count) || count <= 0) return;
        const state = get();
        const ride = state.rides.find(r => r.id === rideId);
        if (!ride) return;
        const seats = Math.max(0, ride.seatsLeft);
        const take = Math.min(seats, Math.floor(count));
        if (take <= 0) return;
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === rideId ? { ...r, seatsLeft: Math.max(0, r.seatsLeft - take) } : r
          ),
          myRequests: { ...state.myRequests, [rideId]: 'requested' },
        }));
      },

      cancelRequest: (rideId) =>
        set((state) => {
          const { [rideId]: removed, ...remainingRequests } = state.myRequests;
          return {
            rides: state.rides.map((r) =>
              r.id === rideId ? { ...r, seatsLeft: r.seatsLeft + 1 } : r
            ),
            myRequests: remainingRequests,
          };
        }),

      approveRequest: (rideId, userId) =>
        set((state) => {
          let approvedName: string | undefined;
          const rides = state.rides.map((r) => {
            if (r.id !== rideId) return r;
            const pending = (r.pendingRequests || []).filter(p => p.id !== userId);
            const approved = (r.pendingRequests || []).find(p => p.id === userId);
            if (!approved || r.seatsLeft <= 0) return r;
            approvedName = approved.name;
            // notify driver locally
            notify('Request approved', `${approved.name} has been added as a passenger`);
            return {
              ...r,
              seatsLeft: Math.max(0, r.seatsLeft - 1),
              passengers: [...(r.passengers || []), approved],
              pendingRequests: pending,
              status: r.status === 'open' ? 'matched' : r.status,
            };
          });
          const notifications = [
            { id: `n_${Date.now()}`, title: 'Request approved', message: `${approvedName || 'A passenger'} was approved for your ride.`, type: 'success' as const, read: false, createdAt: new Date().toISOString() },
            ...state.notifications,
          ];
          return { rides, notifications } as Partial<AppStore> as any;
        }),

      denyRequest: (rideId, userId) =>
        set((state) => {
          let deniedName: string | undefined;
          const rides = state.rides.map((r) => {
            if (r.id !== rideId) return r;
            const denied = (r.pendingRequests || []).find(p => p.id === userId);
            if (denied) {
              deniedName = denied.name;
              notify('Request denied', `${denied.name} request has been declined`);
            }
            return {
              ...r,
              pendingRequests: (r.pendingRequests || []).filter(p => p.id !== userId),
            };
          });
          const notifications = [
            { id: `n_${Date.now()}`, title: 'Request denied', message: `You declined ${deniedName || 'a passenger'}.`, type: 'warning' as const, read: false, createdAt: new Date().toISOString() },
            ...state.notifications,
          ];
          return { rides, notifications } as Partial<AppStore> as any;
        }),

      removePassenger: (rideId, userId) =>
        set((state) => ({
          rides: state.rides.map((r) => {
            if (r.id !== rideId) return r;
            const remaining = (r.passengers || []).filter(p => p.id !== userId);
            const removedCount = (r.passengers || []).length - remaining.length;
            const removed = (r.passengers || []).find(p => p.id === userId);
            if (removed) notify('Passenger removed', `${removed.name} was removed from the ride`);
            return {
              ...r,
              passengers: remaining,
              seatsLeft: r.seatsLeft + removedCount,
              status: remaining.length === 0 && (r.status === 'matched') ? 'open' : r.status,
            };
          })
        })),

      toggleSaveRide: (rideId) =>
        set((state) => ({
          rides: state.rides.map((ride) =>
            ride.id === rideId ? { ...ride, saved: !ride.saved } : ride
          ),
        })),

      advanceStatus: (rideId) => {
        const statusTransitions: Record<Ride['status'], Ride['status']> = {
          open: 'matched',       // Driver starts accepting passengers -> passengers confirmed
          requested: 'matched',   // Passenger request approved
          matched: 'enroute',     // Trip begins/driver departs
          enroute: 'completed',   // Trip completed
          completed: 'completed', // Already completed
          cancelled: 'cancelled', // Already cancelled
        };

        set((state) => ({
          rides: state.rides.map((ride) =>
            ride.id === rideId 
              ? { ...ride, status: statusTransitions[ride.status] }
              : ride
          ),
        }));
      },

      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),

      setRole: (role) => set((state) => ({
        role,
        // Ensure role change is reflected across screens that remember last role
        lastRoleByScreen: { ...(state.lastRoleByScreen || {}), home: role, trips: role, results: role },
      })),

      setLastTripsTab: (role, tab) =>
        set((state) => ({
          lastTripsTabByRole: {
            ...state.lastTripsTabByRole,
            [role]: tab as any,
          },
        })),

      setLastRoleForScreen: (screen, role) =>
        set((state) => ({
          lastRoleByScreen: { ...(state.lastRoleByScreen || {}), [screen]: role },
        })),

      setLastViewMode: (role, mode) =>
        set((state) => ({
          lastViewModeByRole: { ...(state.lastViewModeByRole || { passenger: 'list', driver: 'list' }), [role]: mode },
        })),

      dismissNotificationsPrompt: () => set({ dismissedNotificationsPrompt: true }),

      addNotification: (n) =>
        set((state) => ({
          notifications: [
            { id: `n_${Date.now()}`, title: n.title, message: n.message, type: n.type || 'info', read: false, createdAt: new Date().toISOString() },
            ...state.notifications,
          ],
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((m) => (m.id === id ? { ...m, read: true } : m)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((m) => ({ ...m, read: true })),
        })),

      clearNotifications: () => set({ notifications: [] }),

      // Remove a single notification by id
      removeNotification: (id: string) =>
        set((state) => ({ notifications: state.notifications.filter(n => n.id !== id) })),

  setVisitedNotificationsNow: () => set({ lastVisitedNotificationsAt: new Date().toISOString() }),
  setNotificationsSelection: (ids) => set({ notificationsSelection: ids }),
  clearNotificationsSelection: () => set({ notificationsSelection: [] }),
      // ----- Offline / Sync logic -----
      goOffline: () => set({ isOnline: false }),
      queueAction: (type, payload) => set(state => ({ pendingActions: [
        { id: `qa_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, type, payload, at: new Date().toISOString() },
        ...(state.pendingActions || [])
      ] })),
      goOnlineAndSync: async () => {
        // Simulate network delay + applying queued actions (limited subset for demo)
        const state = get();
        if (state.isOnline) return; // already online
        set({ isOnline: true });
        const actions = [...(state.pendingActions || [])].reverse(); // oldest first
        for (const act of actions) {
          try {
            if (act.type === 'requestSeat' && act.payload?.rideId) {
              get().requestSeat(act.payload.rideId);
            } else if (act.type === 'addSavedRoute' && act.payload?.route) {
              get().addSavedRoute(act.payload.route);
            }
            // Additional action types can be applied here
          } catch (e) {
            console.warn('Failed to replay action', act.id, e);
          }
        }
        set({ pendingActions: [], lastSyncAt: new Date().toISOString() });
        // Add a notification summarizing sync
        get().addNotification({ title: 'Synced offline changes', message: `${actions.length} action${actions.length===1?'':'s'} applied.` , type: 'success' });
      },
  setAutoSeedToastShown: () => set({ autoSeedToastShown: true }),

      seedNotificationsMock: () =>
        set((state) => {
          if ((state.notifications || []).length > 0) return {} as any;
          const now = Date.now();
          const demo = [
            { id: `n_${now - 1000 * 60 * 60}`, title: 'Ride request accepted', message: 'Your seat for Halifax → Truro is confirmed.', type: 'success' as const, read: false, createdAt: new Date(now - 1000 * 60 * 60).toISOString() },
            { id: `n_${now - 1000 * 60 * 45}`, title: 'New message from John', message: 'See you at the pickup spot.', type: 'info' as const, read: false, createdAt: new Date(now - 1000 * 60 * 45).toISOString() },
            { id: `n_${now - 1000 * 60 * 20}`, title: 'Driver verification updated', message: 'Your verification badge is now visible.', type: 'success' as const, read: false, createdAt: new Date(now - 1000 * 60 * 20).toISOString() },
            { id: `n_${now - 1000 * 60 * 5}`, title: 'Reminder', message: 'Your trip starts in 15 minutes.', type: 'warning' as const, read: false, createdAt: new Date(now - 1000 * 60 * 5).toISOString() },
            { id: `n_${now - 1000 * 60 * 2}`, title: 'Payout sent', message: 'Your weekly earnings of $124.00 have been deposited to your account.', type: 'success' as const, read: false, createdAt: new Date(now - 1000 * 60 * 2).toISOString() },
          ];
          return { notifications: demo } as Partial<AppStore> as any;
        }),

      dismissWhatsNew: () => set({ whatsNewDismissedAt: new Date().toISOString() }),

      setRating: (rideId, stars, comment) =>
        set((state) => {
          const now = new Date().toISOString();
          const next = { ...(state.ratingsByRide || {}) } as Record<UUID, { stars: number; comment?: string; at: string }>;
          next[rideId] = { stars, comment, at: now };
          try {
            notify('Thanks for your rating', `You rated this ride ${stars} star${stars === 1 ? '' : 's'}.`);
          } catch {}
          return { ratingsByRide: next } as Partial<AppStore> as any;
        }),

      // Local-only: store driver's passenger star ratings per ride
      ratePassenger: (rideId, passengerId, stars) =>
        set((state) => {
          if (!Number.isFinite(stars) || stars < 1 || stars > 5) return {} as any;
          const map = { ...(state.passengerRatings || {}) } as Record<UUID, Record<UUID, number>>;
          const forRide = { ...(map[rideId] || {}) } as Record<UUID, number>;
          forRide[passengerId] = Math.round(stars);
          map[rideId] = forRide;
          try { notify('Passenger rated', 'Thanks for keeping our community safe and respectful.'); } catch {}
          return { passengerRatings: map } as Partial<AppStore> as any;
        }),

      addChatMessage: (rideId, msg) =>
        set((state) => {
          const map = { ...(state.chatMessagesByRide || {}) } as Record<UUID, ChatMessage[]>;
          const list = map[rideId] ? [...map[rideId]] : [];
          list.push(msg);
          map[rideId] = list;
          const isIncoming = msg.from !== 'me';
          return {
            chatMessagesByRide: map,
            notifications: isIncoming
              ? [
                  { id: `n_${Date.now()}`, title: 'New message', message: msg.text, type: 'info', read: false, createdAt: new Date().toISOString() },
                  ...state.notifications,
                ]
              : state.notifications,
          } as Partial<AppStore> as any;
        }),

      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
        })),

      addRecentSearch: (query: string) => {
        if (!query.trim()) return;
        
        const trimmedQuery = query.trim();
        set((state) => {
          const filteredSearches = state.recentSearches.filter(
            s => s.toLowerCase() !== trimmedQuery.toLowerCase()
          );
          const newSearches = [trimmedQuery, ...filteredSearches].slice(0, 8);
          
          // In Demo Mode avoid persistence; otherwise save to AsyncStorage
          if (!DEMO_MODE) {
            AsyncStorage.setItem('RS.v1.recentSearches', JSON.stringify(newSearches));
            AsyncStorage.setItem('RS.v1.filters', JSON.stringify({ ...state.filters, query: trimmedQuery }));
          }
          
          return {
            recentSearches: newSearches,
            filters: { ...state.filters, query: trimmedQuery }
          };
        });
      },

      addSavedRoute: (route) => {
        const newRoute: SavedRoute = {
          ...route,
          id: `route_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        
        set((state) => ({
          savedRoutes: [...state.savedRoutes, newRoute],
        }));
      },

      updateSavedRoute: (id, updates) =>
        set((state) => ({
          savedRoutes: state.savedRoutes.map((route) =>
            route.id === id ? { ...route, ...updates } : route
          ),
        })),

      deleteSavedRoute: (id) =>
        set((state) => ({
          savedRoutes: state.savedRoutes.filter((route) => route.id !== id),
        })),

      exportData: async () => {
        const state = get();
        const exportData = {
          profile: state.profile,
          savedRoutes: state.savedRoutes,
          recentSearches: state.recentSearches,
          filters: state.filters,
          exportedAt: new Date().toISOString(),
          version: '1.0',
        };
        
        return JSON.stringify(exportData, null, 2);
      },

      resetAllData: () => {
        set({
          rides: [],
          myRequests: {},
          savedRoutes: [],
          recentSearches: [],
          filters: { time: FilterTimeSpan.Any },
          profile: defaultProfile,
          seedVersion: 1,
        });
        
        // Clear AsyncStorage
        AsyncStorage.multiRemove([
          'RS.v1.recentSearches',
          'RS.v1.filters',
        ]);
      },

      reseedData: () => {
        const newRides = generateBetaRides();
        set({
          rides: newRides,
          seedVersion: get().seedVersion + 1,
          myRequests: {},
        });
      },

      seedBetaData: async () => {
        try {
          const newRides = generateBetaRides();
          set({
            rides: newRides,
            firstRun: false,
            seedVersion: 2,
            myRequests: {},
            profile: { ...defaultProfile, verified: true },
          });
        } catch (error) {
          console.error('Error seeding beta data:', error);
          throw error;
        }
      },

      // Populate Trips screen with mock data covering both roles
      seedTripsMock: () => {
        // Ensure base rides exist
        if (!get().rides.length) {
          get().reseedData();
        }
        const current = get();
        const profile = current.profile;
        let rides = [...current.rides];
        const myRequests = { ...current.myRequests };

        // Helpers
        const notMine = (r: Ride) => r.driver.id !== profile.id;
        const findNext = (pool: Ride[], used: Set<string>) => pool.find(r => !used.has(r.id));
        const usedIds = new Set<string>();

        // 1) Passenger scenarios (ensure pending, upcoming, ongoing, completed)
        const passengerPool = rides.filter(notMine);
        // Pending (requested)
        const pPending = findNext(passengerPool.filter(r => r.status === 'open'), usedIds);
        if (pPending) {
          usedIds.add(pPending.id);
          myRequests[pPending.id] = 'requested';
        }
        // Upcoming (matched)
        const pUpcoming = findNext(passengerPool.filter(r => r.status === 'open' || r.status === 'matched'), usedIds);
        if (pUpcoming) {
          usedIds.add(pUpcoming.id);
          myRequests[pUpcoming.id] = 'matched';
          rides = rides.map(r => r.id === pUpcoming.id ? { ...r, status: 'matched' } : r);
        }
        // Ongoing (enroute)
        const pOngoing = findNext(passengerPool, usedIds);
        if (pOngoing) {
          usedIds.add(pOngoing.id);
          myRequests[pOngoing.id] = 'matched';
          rides = rides.map(r => r.id === pOngoing.id
            ? {
                ...r,
                status: 'enroute',
                seatsLeft: Math.max(0, r.seatsLeft - 1),
                passengers: [...(r.passengers || []), { id: profile.id, name: profile.name, rating: 4.8 }],
              }
            : r
          );
        }
        // Completed (completed)
        const pCompleted = findNext(passengerPool, usedIds);
        if (pCompleted) {
          usedIds.add(pCompleted.id);
          myRequests[pCompleted.id] = 'matched';
          rides = rides.map(r => r.id === pCompleted.id
            ? {
                ...r,
                status: 'completed',
                passengers: [...(r.passengers || []), { id: profile.id, name: profile.name, rating: 4.8 }],
              }
            : r
          );
        }

        // 2) Driver scenarios (open with pending, enroute ongoing, completed)
        const template = rides.find(notMine) || rides[0];
        if (template) {
          const base = new Date(template.dateISO).getTime();
          const mkId = (suffix: string) => (`ride_driver_${Date.now()}_${suffix}` as UUID);
          const driverOpen: Ride = {
            ...template,
            id: mkId('open'),
            driver: { id: profile.id, name: profile.name, rating: 4.9, verified: true },
            status: 'open',
            seatsTotal: 3,
            seatsLeft: 3,
            pendingRequests: [
              { id: 'p_demo_1', name: 'Noah Clark', rating: 4.5 },
              { id: 'p_demo_2', name: 'Liam Wilson', rating: 4.2 },
            ],
            passengers: [],
            dateISO: new Date(base + 2 * 60 * 60 * 1000).toISOString(),
          };
          const driverEnroute: Ride = {
            ...template,
            id: mkId('enroute'),
            driver: { id: profile.id, name: profile.name, rating: 4.9, verified: true },
            status: 'enroute',
            seatsTotal: 3,
            seatsLeft: 1,
            pendingRequests: [],
            passengers: [
              { id: 'u_demo_1', name: 'Ava Morgan', rating: 4.8 },
              { id: 'u_demo_2', name: 'Ethan Brown', rating: 4.6 },
            ],
            dateISO: new Date(base + 4 * 60 * 60 * 1000).toISOString(),
          };
          const driverCompleted: Ride = {
            ...template,
            id: mkId('completed'),
            driver: { id: profile.id, name: profile.name, rating: 4.9, verified: true },
            status: 'completed',
            seatsTotal: 3,
            seatsLeft: 0,
            pendingRequests: [],
            passengers: [
              { id: 'u_demo_3', name: 'Olivia Reed', rating: 4.7 },
              { id: 'u_demo_4', name: 'Mason Hill', rating: 4.5 },
            ],
            dateISO: new Date(base - 24 * 60 * 60 * 1000).toISOString(), // yesterday
          };
          rides = [...rides, driverOpen, driverEnroute, driverCompleted];
        }

        // Sort chronologically
        rides = rides.sort((a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime());

        set({ rides, myRequests });
      },

      resetToLanding: () => {
        set({
          rides: [],
          myRequests: {},
          savedRoutes: [],
          profile: defaultProfile,
          firstRun: true,
          seedVersion: 2,
          filters: { time: FilterTimeSpan.Any },
        });
      },

      // Reset demo data in-place without navigating away
      resetDemoData: () => {
        set({
          rides: generateBetaRides(),
          myRequests: {},
          recentSearches: [],
          filters: { time: FilterTimeSpan.Any },
          seedVersion: (get().seedVersion || 0) + 1,
        });
      },

      clearStorage: async () => {
        try {
          await AsyncStorage.removeItem('ridesplit-storage');
          // Reset to initial state
          set({
            rides: [],
            myRequests: {},
            savedRoutes: [],
            profile: defaultProfile,
            firstRun: true,
            seedVersion: 2,
            filters: { time: FilterTimeSpan.Any },
          });
        } catch (error) {
          console.error('Error clearing storage:', error);
        }
      },
    }),
    {
      name: 'ridesplit-storage',
      storage: DEMO_MODE
        ? NoopStorage
        : {
            getItem: async (name) => {
              try {
                const value = await AsyncStorage.getItem(name);
                return value ? JSON.parse(value) : null;
              } catch (error) {
                console.error('Error getting item from storage:', error);
                return null;
              }
            },
            setItem: async (name, value) => {
              try {
                await AsyncStorage.setItem(name, JSON.stringify(value));
              } catch (error) {
                console.error('Error setting item in storage:', error);
              }
            },
            removeItem: async (name) => {
              try {
                await AsyncStorage.removeItem(name);
              } catch (error) {
                console.error('Error removing item from storage:', error);
              }
            },
          },
      onRehydrateStorage: () => (state) => {
        try {
          // In Demo Mode, reseed on every hydration to keep data fresh
          if (DEMO_MODE) {
            if (state && typeof state.reseedData === 'function') {
              state.reseedData();
            }
            return;
          }
          // Non-demo: Only auto-seed if we have no rides and it's not first run
          if (state && !state.firstRun && (!state.rides.length || state.seedVersion < 2)) {
            state.reseedData();
          }
          // Ensure notifications have demo data when empty on app restart (even after first run)
          if (state && (!state.notifications || state.notifications.length === 0)) {
            // seed only when empty to avoid overwriting real data
            if (typeof state.seedNotificationsMock === 'function') {
              state.seedNotificationsMock();
            }
          }
        } catch (error) {
          console.error('Error during storage rehydration:', error);
        }
      },
    }
  )
);