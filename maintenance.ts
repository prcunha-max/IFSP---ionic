import type { Maintenance } from '../types';

export type MaintenanceStatus = 'overdue' | 'soon' | 'ok';

export interface MaintenanceCheck {
  status: MaintenanceStatus;
  nextKm?: number;
  nextDate?: Date;
  kmRemaining?: number;
  daysRemaining?: number;
  reasons: string[];
}

export function checkMaintenance(item: Maintenance, currentKm: number, now = new Date()): MaintenanceCheck {
  const nextKm = item.intervalKm ? item.lastKm + item.intervalKm : undefined;
  const nextDate = item.intervalMonths
    ? (() => {
        const date = new Date(item.lastDate);
        date.setMonth(date.getMonth() + item.intervalMonths!);
        return date;
      })()
    : undefined;

  const kmRemaining = nextKm === undefined ? undefined : nextKm - currentKm;
  const daysRemaining = nextDate === undefined
    ? undefined
    : Math.ceil((nextDate.getTime() - now.getTime()) / 86400000);

  const kmDue = kmRemaining !== undefined && kmRemaining <= 0;
  const dateDue = daysRemaining !== undefined && daysRemaining <= 0;
  const reasons: string[] = [];

  if (kmDue) reasons.push('limite de quilometragem atingido');
  if (dateDue) reasons.push('prazo por tempo atingido');

  if (kmDue || dateDue) {
    return { status: 'overdue', nextKm, nextDate, kmRemaining, daysRemaining, reasons };
  }

  // Aviso antecipado: até 500 km ou 30 dias antes do vencimento.
  const kmSoon = kmRemaining !== undefined && kmRemaining <= 500;
  const dateSoon = daysRemaining !== undefined && daysRemaining <= 30;

  if (kmSoon || dateSoon) {
    if (kmSoon) reasons.push('aproximação do limite de quilometragem');
    if (dateSoon) reasons.push('aproximação do prazo por tempo');
    return { status: 'soon', nextKm, nextDate, kmRemaining, daysRemaining, reasons };
  }

  return { status: 'ok', nextKm, nextDate, kmRemaining, daysRemaining, reasons };
}

export function formatDate(value?: Date): string {
  return value ? value.toLocaleDateString('pt-BR') : 'Não definido';
}