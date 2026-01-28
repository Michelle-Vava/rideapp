import { Ride } from '../types/models';

export type TripCounts = {
  passenger: { pending: number; upcoming: number; ongoing: number; completed: number; total: number };
  driver: { requests: number; upcoming: number; ongoing: number; completed: number; total: number };
};

export function computeTripCounts(rides: Ride[], myRequests: Record<string, 'requested' | 'matched' | 'cancelled'>, profileId: string): TripCounts {
  // Driver perspective
  const driverRides = rides.filter(r => r.driver.id === profileId);
  const driverRequests = driverRides.reduce((sum, r) => sum + ((r.pendingRequests?.length || 0) > 0 ? 1 : 0), 0);
  const driverOngoing = driverRides.filter(r => r.status === 'enroute').length;
  const driverUpcoming = driverRides.filter(r => (r.status === 'open' || r.status === 'matched') && (r.pendingRequests?.length || 0) === 0).length;
  const driverCompleted = driverRides.filter(r => r.status === 'completed' || r.status === 'cancelled').length;
  const driverTotal = driverRequests + driverUpcoming + driverOngoing + driverCompleted;

  // Passenger perspective
  const passengerRelated = rides.filter(r => {
    const requested = !!myRequests[r.id as any];
    const isPassenger = (r.passengers || []).some(p => p.id === profileId);
    return requested || isPassenger;
  });
  const passengerPending = passengerRelated.filter(r => myRequests[r.id as any] === 'requested').length;
  const passengerUpcoming = passengerRelated.filter(r => (r.status === 'open' || r.status === 'matched') && myRequests[r.id as any] !== 'requested').length;
  const passengerOngoing = passengerRelated.filter(r => r.status === 'enroute').length;
  const passengerCompleted = passengerRelated.filter(r => r.status === 'completed' || r.status === 'cancelled').length;
  const passengerTotal = passengerPending + passengerUpcoming + passengerOngoing + passengerCompleted;

  return {
    passenger: { pending: passengerPending, upcoming: passengerUpcoming, ongoing: passengerOngoing, completed: passengerCompleted, total: passengerTotal },
    driver: { requests: driverRequests, upcoming: driverUpcoming, ongoing: driverOngoing, completed: driverCompleted, total: driverTotal },
  };
}
