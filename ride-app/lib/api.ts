// lib/api.ts
// Lightweight API facade with mocked data for local development.

export type VehicleSummary = {
  id: string;
  label: string; // e.g., "Blue Toyota Camry"
  make?: string;
  model?: string;
  color?: string; // lowercase color keyword
  openRequests: number;
  createdAt?: string; // ISO
};

// In real implementation, replace with a network call
export async function apiGetMyVehicleSummaries(): Promise<VehicleSummary[]> {
  // Simulated latency
  await new Promise((r) => setTimeout(r, 150));
  return [
    {
      id: 'veh_8f3acb12',
      label: 'Blue Toyota Camry',
      make: 'Toyota',
      model: 'Camry',
      color: 'blue',
      openRequests: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'veh_51d92a77',
      label: 'White Honda Civic',
      make: 'Honda',
      model: 'Civic',
      color: 'white',
      openRequests: 0,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'veh_aa2190ce',
      label: 'Black Ford Escape',
      make: 'Ford',
      model: 'Escape',
      color: 'black',
      openRequests: 1,
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
  ];
}
