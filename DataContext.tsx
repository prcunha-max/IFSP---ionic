import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { AppData, Vehicle, Trip, Maintenance, ServiceRecord } from '../types';
import { createDemoData, createId, loadData, saveData } from '../services/storage';

interface DataContextValue {
  data: AppData;
  ready: boolean;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  addTrip: (trip: Omit<Trip, 'id' | 'distanceKm' | 'durationMinutes'>) => void;
  addMaintenance: (item: Omit<Maintenance, 'id'>) => void;
  addService: (service: Omit<ServiceRecord, 'id'>) => void;
  resetDemo: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [data, setData] = useState<AppData>({
    vehicles: [], trips: [], maintenances: [], services: [],
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadData().then(saved => {
      setData(saved.vehicles.length ? saved : createDemoData());
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) void saveData(data);
  }, [data, ready]);

  const value = useMemo<DataContextValue>(() => ({
    data,
    ready,
    addVehicle: vehicle => setData(prev => ({
      ...prev,
      vehicles: [...prev.vehicles, { ...vehicle, id: createId() }],
    })),
    updateVehicle: vehicle => setData(prev => ({
      ...prev,
      vehicles: prev.vehicles.map(item => item.id === vehicle.id ? vehicle : item),
    })),
    addTrip: trip => {
      const distanceKm = trip.endKm - trip.startKm;
      const durationMinutes = Math.max(0, Math.round(
        (new Date(trip.endAt).getTime() - new Date(trip.startAt).getTime()) / 60000
      ));
      setData(prev => ({
        ...prev,
        trips: [{ ...trip, id: createId(), distanceKm, durationMinutes }, ...prev.trips],
        vehicles: prev.vehicles.map(v => v.id === trip.vehicleId
          ? { ...v, currentKm: Math.max(v.currentKm, trip.endKm) } : v),
      }));
    },
    addMaintenance: item => setData(prev => ({
      ...prev,
      maintenances: [...prev.maintenances, { ...item, id: createId() }],
    })),
    addService: service => setData(prev => ({
      ...prev,
      services: [{ ...service, id: createId() }, ...prev.services],
      maintenances: prev.maintenances.map(item => item.id === service.maintenanceId
        ? { ...item, lastKm: service.km, lastDate: service.date } : item),
    })),
    resetDemo: () => setData(createDemoData()),
  }), [data, ready]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData deve ser usado dentro de DataProvider.');
  return context;
}