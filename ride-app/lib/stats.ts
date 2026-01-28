import { Ride } from '../types/models';
import { UUID } from '../types/models';

// Compute earnings for a single ride (simple model: passengers * price)
export function earningsForRide(ride: Ride): number {
  const passengerCount = ride.passengers?.length || 0;
  const price = typeof ride.price === 'number' ? ride.price : 0;
  return passengerCount * price;
}

export interface DriverDailyStats {
  earningsToday: number;
  seatsFilledToday: number;
  pendingRequests: number;
}

export function driverDailyStats(rides: Ride[], driverId: UUID, now: Date = new Date()): DriverDailyStats {
  const todayStr = now.toDateString();
  let earningsToday = 0;
  let seatsFilledToday = 0;
  let pendingRequests = 0;
  for (const r of rides) {
    if (r.driver.id !== driverId) continue;
    const d = new Date(r.dateISO);
    const sameDay = d.toDateString() === todayStr;
    if (sameDay) {
      seatsFilledToday += r.passengers?.length || 0;
      if (r.status === 'completed' || r.status === 'enroute' || r.status === 'matched') {
        earningsToday += earningsForRide(r);
      }
    }
    pendingRequests += r.pendingRequests?.length || 0;
  }
  return { earningsToday, seatsFilledToday, pendingRequests };
}

export interface PassengerImpactStats {
  tripsCompleted: number;
  carbonSavedKg: number;
  estimatedCostSaved: number; // heuristic: km * 0.35 vs paid price portion
}

export function passengerImpactStats(rides: Ride[], myRequests: Record<UUID, string>, passengerId: UUID): PassengerImpactStats {
  let tripsCompleted = 0;
  let carbonSavedKg = 0;
  let estimatedCostSaved = 0;
  for (const r of rides) {
    const isPassenger = (r.passengers || []).some(p => p.id === passengerId);
    if (!isPassenger) continue;
    if (r.status === 'completed') tripsCompleted++;
    if (typeof r.carbonSavingKg === 'number') carbonSavedKg += r.carbonSavingKg;
    // heuristic: solo driving cost estimate: distanceKm * $0.35 minus seat price paid
    if (typeof r.distanceKm === 'number' && typeof r.price === 'number') {
      const soloCost = r.distanceKm * 0.35;
      // Assume passenger paid the seat price; savings can't be negative
      const seatPrice = r.price;
      const saved = Math.max(0, soloCost - seatPrice);
      estimatedCostSaved += saved;
    }
  }
  return { tripsCompleted, carbonSavedKg: Math.round(carbonSavedKg), estimatedCostSaved: Math.round(estimatedCostSaved) };
}
