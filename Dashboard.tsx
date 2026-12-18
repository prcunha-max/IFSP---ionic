import React, { useMemo } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonButton, IonIcon, IonGrid, IonRow, IonCol } from '@ionic/react';
import { carSport, speedometer, warningOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import Page from '../components/Page';
import StatusPill from '../components/StatusPill';
import { useData } from '../context/DataContext';
import { checkMaintenance, formatDate } from '../services/maintenance';

const Dashboard: React.FC = () => {
  const { data } = useData();
  const history = useHistory();
  const vehicle = data.vehicles[0];
  const checks = useMemo(() => vehicle ? data.maintenances.filter(m => m.vehicleId === vehicle.id)
    .map(item => ({ item, check: checkMaintenance(item, vehicle.currentKm) })) : [], [data, vehicle]);
  const overdue = checks.filter(x => x.check.status === 'overdue').length;
  const soon = checks.filter(x => x.check.status === 'soon').length;
  const totalKm = data.trips.filter(t => t.vehicleId === vehicle?.id).reduce((sum, t) => sum + t.distanceKm, 0);

  return (
    <Page title="AutoCare — Início">
      <div className="welcome">
        <p className="eyebrow">PAINEL DO VEÍCULO</p>
        <h1>Olá, motorista!</h1>
        <p className="muted">Acompanhe seu veículo e antecipe os cuidados.</p>
      </div>
      {vehicle ? (
        <IonCard className="vehicle-hero">
          <IonCardContent>
            <div className="hero-row">
              <div><p className="hero-label">SEU VEÍCULO</p><h2>{vehicle.brand} {vehicle.model}</h2><p>{vehicle.year} • {vehicle.plate}</p></div>
              <IonIcon icon={carSport} className="hero-icon"/>
            </div>
            <div className="km-display"><span>Quilometragem atual</span><strong>{vehicle.currentKm.toLocaleString('pt-BR')} km</strong></div>
          </IonCardContent>
        </IonCard>
      ) : <IonCard><IonCardContent>Cadastre seu primeiro veículo para começar.</IonCardContent></IonCard>}
      <IonGrid className="stats-grid">
        <IonRow>
          <IonCol><div className="stat-card"><IonIcon icon={warningOutline} color="danger"/><strong>{overdue}</strong><span>Vencidas</span></div></IonCol>
          <IonCol><div className="stat-card"><IonIcon icon={checkmarkCircleOutline} color="success"/><strong>{soon}</strong><span>Próximas</span></div></IonCol>
          <IonCol><div className="stat-card"><IonIcon icon={speedometer} color="primary"/><strong>{totalKm.toLocaleString('pt-BR')}</strong><span>Km registrados</span></div></IonCol>
        </IonRow>
      </IonGrid>
      <div className="section-heading"><h2>Atenção à manutenção</h2><IonButton fill="clear" onClick={() => history.push('/app/maintenance')}>Ver todas</IonButton></div>
      {checks.length === 0 && <p className="muted">Nenhuma manutenção cadastrada.</p>}
      {checks.slice(0, 4).map(({ item, check }) => (
        <IonCard key={item.id} className="list-card">
          <IonCardContent className="maintenance-row">
            <div><strong>{item.name}</strong><p className="muted small">{check.nextKm ? `Próxima em ${check.nextKm.toLocaleString('pt-BR')} km` : ''}{check.nextDate ? ` • ${formatDate(check.nextDate)}` : ''}</p></div>
            <StatusPill status={check.status}/>
          </IonCardContent>
        </IonCard>
      ))}
      <IonButton expand="block" onClick={() => history.push('/app/trip')}>Registrar utilização do veículo</IonButton>
      <IonButton expand="block" fill="outline" onClick={() => history.push('/app/vehicle')}>Gerenciar veículo</IonButton>
    </Page>
  );
};
export default Dashboard;