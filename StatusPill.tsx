import React from 'react';
import { IonBadge } from '@ionic/react';
import type { MaintenanceStatus } from '../services/maintenance';

const StatusPill: React.FC<{ status: MaintenanceStatus }> = ({ status }) => {
  const config = {
    overdue: { color: 'danger', label: 'Vencida' },
    soon: { color: 'warning', label: 'Atenção' },
    ok: { color: 'success', label: 'Em dia' },
  }[status];
  return <IonBadge color={config.color}>{config.label}</IonBadge>;
};
export default StatusPill;