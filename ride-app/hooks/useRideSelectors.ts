import { useMemo } from 'react';
import { useStore } from '../store';
import { Ride, FilterTimeSpan } from '../types/models';

export interface UseRideFiltersOptions {
  // Advanced transient UI filter values (not persisted in store filters object)
  minSeats: number;
  verifiedOnly: boolean;
  maxDistanceKm: number;
  maxPrice?: number;
  minDriverRating?: number;
}

export interface RideFilterResult {
  filtered: Ride[]; // status=open after all filters
  myRidesOpen: Ride[]; // driver perspective convenience
  leavingSoon: Ride[]; // next 6h slice
  nearYou: Ride[]; // <=15km slice
  topDrivers: Array<{ id: string; name: string; rating: number; count: number; nearestKm?: number }>;
  today: Ride[];
  tomorrow: Ride[];
  thisWeek: Ride[];
  anyFilterActive: boolean;
  activeFilterCount: number;
}

function applyBaseFilters(rides: Ride[], query?: string) {
  if (!query?.trim()) return rides;
  const q = query.toLowerCase();
  return rides.filter(r =>
    r.origin.toLowerCase().includes(q) ||
    r.destination.toLowerCase().includes(q) ||
    r.driver.name.toLowerCase().includes(q)
  );
}

function applyTimeFilter(rides: Ride[], time?: FilterTimeSpan) {
  if (time === FilterTimeSpan.Day) {
    const end = new Date();
    end.setDate(end.getDate() + 1);
    return rides.filter(r => new Date(r.dateISO) <= end);
  }
  if (time === FilterTimeSpan.TwoDays) {
    const end = new Date();
    end.setDate(end.getDate() + 2);
    return rides.filter(r => new Date(r.dateISO) <= end);
  }
  if (time === FilterTimeSpan.Week) {
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return rides.filter(r => new Date(r.dateISO) <= weekFromNow);
  }
  return rides; // 'any'
}

export function useRideFilters(opts: UseRideFiltersOptions): RideFilterResult {
  const { minSeats, verifiedOnly, maxDistanceKm, maxPrice, minDriverRating } = opts;
  const rides = useStore(s => s.rides);
  const role = useStore(s => s.role);
  const profileId = useStore(s => s.profile.id);
  const filters = useStore(s => s.filters);
  const myRequests = useStore(s => s.myRequests);

  // Normalize status strings to a canonical set and deduplicate rides by id
  const baseRides = useMemo(() => {
    const normalizeStatus = (raw?: string): Ride['status'] => {
      const s = (raw || '').toLowerCase();
      if (s === 'open' || s === 'accepting' || s === 'available') return 'open';
      if (s === 'matched' || s === 'confirmed' || s === 'booked') return 'matched';
      if (s === 'enroute' || s === 'inprogress' || s === 'in_progress' || s === 'ongoing' || s === 'in progress') return 'enroute';
      if (s === 'completed' || s === 'done' || s === 'finished') return 'completed';
      if (s === 'cancelled' || s === 'canceled' || s === 'void') return 'cancelled';
      return 'open';
    };
    // Deduplicate by first occurrence of id
    const unique = (rides || []).filter((r, i, arr) => arr.findIndex(t => t.id === r.id) === i);
    // Canonicalize status to prevent tag/color mismatch downstream
    return unique.map(r => ({ ...r, status: normalizeStatus((r as any).status) })) as Ride[];
  }, [rides]);

  // Open rides belonging to current driver (cached separately for convenience)
  const myRidesOpen = useMemo(() => {
    return baseRides.filter(r => r.driver.id === profileId && (r.status === 'open' || r.status === 'matched' || r.status === 'enroute'));
  }, [baseRides, profileId]);

  const filtered = useMemo(() => {
    let result = baseRides as Ride[];
    result = applyBaseFilters(result, filters.query);
    result = applyTimeFilter(result, filters.time);

    if (minSeats) result = result.filter(r => r.seatsLeft >= minSeats);
    if (verifiedOnly) result = result.filter(r => r.driver.verified);
    // distance
    result = result.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= maxDistanceKm : true));
    if (typeof maxPrice === 'number') result = result.filter(r => (typeof r.price === 'number' ? r.price <= maxPrice : true));
    if (typeof minDriverRating === 'number') result = result.filter(r => (typeof r.driver?.rating === 'number' ? r.driver.rating >= minDriverRating : true));

    // Passenger: show open + matched (seats still left) + enroute (if they are already a passenger/requested) future rides
    if (role === 'passenger') {
      result = result
        .filter(r => {
          if (r.status === 'open') return true;
          if (r.status === 'matched') return true; // allow joining
          if (r.status === 'enroute') return true; // read-only display
          return false;
        })
        // Exclude rides owned by me from discovery
        .filter(r => r.driver.id !== profileId)
        // Exclude rides I'm already part of (joined or have a pending/matched request)
        .filter(r => {
          const amPassenger = (r.passengers || []).some(p => p.id === profileId);
          const req = (myRequests as any)[r.id];
          const haveRequest = req === 'requested' || req === 'matched';
          return !amPassenger && !haveRequest;
        });
    } else {
      // Driver browsing public feed: keep open only (driver's own list handled separately)
      result = result.filter(r => r.status === 'open');
    }
    // Final dedupe safeguard after filters (in case upstream data changes at runtime)
    return result.filter((r, i, arr) => arr.findIndex(t => t.id === r.id) === i);
  }, [baseRides, role, filters.query, filters.time, minSeats, verifiedOnly, maxDistanceKm, maxPrice, minDriverRating, myRequests, profileId]);

  const now = useMemo(() => new Date(), []); // stable anchor for this render
  const leavingSoon = useMemo(() => {
    const sixHoursFromNow = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    return filtered.filter(r => {
      const t = new Date(r.dateISO);
      return t >= now && t <= sixHoursFromNow;
    }).slice(0, 10);
  }, [filtered, now]);

  const nearYou = useMemo(() => filtered.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= 15 : false)).slice(0, 12), [filtered]);

  const topDrivers = useMemo(() => {
    const nearby = filtered.filter(r => (typeof r.distanceKm === 'number' ? r.distanceKm <= 15 : false));
    const map = new Map<string, { id: string; name: string; rating: number; count: number; nearestKm?: number }>();
    for (const r of nearby) {
      const d = r.driver;
      const prev = map.get(d.id);
      const dist = typeof r.distanceKm === 'number' ? Math.round(r.distanceKm) : undefined;
      if (!prev) {
        map.set(d.id, { id: d.id, name: d.name, rating: d.rating || 0, count: 1, nearestKm: dist });
      } else {
        prev.count += 1;
        if (typeof dist === 'number' && (typeof prev.nearestKm !== 'number' || dist < prev.nearestKm)) prev.nearestKm = dist;
      }
    }
    return Array.from(map.values())
      .sort((a, b) => (b.rating - a.rating) || ((a.nearestKm || 9999) - (b.nearestKm || 9999)))
      .slice(0, 3);
  }, [filtered]);

  const today = useMemo(() => {
    const today = new Date();
    return filtered.filter(r => new Date(r.dateISO).toDateString() === today.toDateString());
  }, [filtered]);

  const tomorrow = useMemo(() => {
    const today = new Date();
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    return filtered.filter(r => new Date(r.dateISO).toDateString() === tomorrow.toDateString());
  }, [filtered]);

  const thisWeek = useMemo(() => {
    const today = new Date();
    const end = new Date(today); end.setDate(end.getDate() + 7);
    return filtered.filter(r => {
      const d = new Date(r.dateISO);
      const isToday = d.toDateString() === today.toDateString();
      const isTomorrow = d.toDateString() === new Date(today.getTime() + 24 * 60 * 60 * 1000).toDateString();
      return d > new Date(today.toDateString()) && d <= end && !isToday && !isTomorrow;
    });
  }, [filtered]);

  const anyFilterActive = (minSeats ?? 2) !== 2 || verifiedOnly || maxDistanceKm !== 25 || typeof maxPrice === 'number' || typeof minDriverRating === 'number' || (filters.time && filters.time !== FilterTimeSpan.Any) || !!(filters.query?.trim());

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if ((minSeats ?? 2) !== 2) c++;
    if (verifiedOnly) c++;
    if (maxDistanceKm !== 25) c++;
    if (typeof maxPrice === 'number') c++;
    if (typeof minDriverRating === 'number') c++;
  if (filters.time && filters.time !== FilterTimeSpan.Any) c++;
    if (filters.query?.trim()) c++;
    return c;
  }, [minSeats, verifiedOnly, maxDistanceKm, maxPrice, minDriverRating, filters.time, filters.query]);

  return { filtered, myRidesOpen, leavingSoon, nearYou, topDrivers, today, tomorrow, thisWeek, anyFilterActive, activeFilterCount };
}
