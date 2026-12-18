import { Preferences } from '@capacitor/preferences';
import type { AppData } from '../types';

const KEY = 'autocare-data';

const emptyData: AppData = {
  vehicles: [],
  trips: [],
  maintenances: [],
  services: [],
};

export async function loadData(): Promise<AppData> {
  try {
    const result = await Preferences.get({ key: KEY });
    if (result.value) return { ...emptyData, ...JSON.parse(result.value) };
  } catch (error) {
    console.warn('Não foi possível ler os dados salvos.', error);
  }

  // Fallback para execução no navegador.
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...emptyData, ...JSON.parse(raw) };
  } catch (error) {
    console.warn('Não foi possível ler o armazenamento local.', error);
  }
  return emptyData;
}

export async function saveData(data: AppData): Promise<void> {
  const serialized = JSON.stringify(data);
  try {
    await Preferences.set({ key: KEY, value: serialized });
  } catch (error) {
    console.warn('Preferências nativas indisponíveis; usando armazenamento web.', error);
  }
  try {
    localStorage.setItem(KEY, serialized);
  } catch {
    // O armazenamento nativo continuará sendo usado no aplicativo instalado.
  }
}

export const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export function createDemoData(): AppData {
  const today = new Date();
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  const date = (d: Date) => d.toISOString();

  const vehicleId = 'demo-fusca';
  return {
    vehicles: [{
      id: vehicleId,
      name: 'Meu Fusca',
      brand: 'Volkswagen',
      model: 'Fusca',
      year: 1980,
      plate: 'ABC1D23',
      fuel: 'Gasolina',
      currentKm: 85000,
    }],
    trips: [],
    maintenances: [
      { id: 'oil', vehicleId, name: 'Troca de óleo do motor', lastKm: 80000, lastDate: date(sixMonthsAgo), intervalKm: 5000, intervalMonths: 6 },
      { id: 'air', vehicleId, name: 'Filtro de ar', lastKm: 78000, lastDate: date(sixMonthsAgo), intervalKm: 10000, intervalMonths: 12 },
      { id: 'brakes', vehicleId, name: 'Inspeção dos freios', lastKm: 82000, lastDate: date(sixMonthsAgo), intervalKm: 5000, intervalMonths: 6 },
      { id: 'belt', vehicleId, name: 'Correia dentada', lastKm: 70000, lastDate: date(sixMonthsAgo), intervalKm: 40000, intervalMonths: 48 },
      { id: 'tires', vehicleId, name: 'Inspeção dos pneus', lastKm: 83000, lastDate: date(sixMonthsAgo), intervalKm: 10000, intervalMonths: 12 },
    ],
    services: [],
  };
}