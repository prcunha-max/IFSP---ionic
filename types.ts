export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  plate: string;
  fuel: string;
  currentKm: number;
}

export interface Trip {
  id: string;
  vehicleId: string;
  startKm: number;
  endKm: number;
  startAt: string;
  endAt: string;
  distanceKm: number;
  durationMinutes: number;
}

export interface Maintenance {
  id: string;
  vehicleId: string;
  name: string;
  lastKm: number;
  lastDate: string;
  intervalKm?: number;
  intervalMonths?: number;
  notes?: string;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  maintenanceId: string;
  name: string;
  date: string;
  km: number;
  cost: number;
  notes: string;
}

export interface AppData {
  vehicles: Vehicle[];
  trips: Trip[];
  maintenances: Maintenance[];
  services: ServiceRecord[];
}