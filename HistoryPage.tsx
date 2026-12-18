import React from 'react';
import { IonCard, IonCardContent, IonSegment, IonSegmentButton, IonLabel } from '@ionic/react';
import Page from '../components/Page';
import { useData } from '../context/DataContext';

const HistoryPage: React.FC = () => {
  const { data } = useData();
  const trips = data.trips;
  const services = data.services;
  return (
    <Page title="Histórico">
      <h2 className="history-heading">Utilizações do veículo</h2>
      {trips.length === 0 ? <p className="muted">Nenhuma utilização registrada ainda.</p> : trips.map(trip => (
        <IonCard key={trip.id}><IonCardContent>
          <div className="history-row"><strong>{trip.distanceKm.toLocaleString('pt-BR')} km percorridos</strong><span>{trip.durationMinutes} min</span></div>
          <p className="muted small">{new Date(trip.startAt).toLocaleString('pt-BR')} — {new Date(trip.endAt).toLocaleString('pt-BR')}</p>
          <p className="small">Hodômetro: {trip.startKm.toLocaleString('pt-BR')} → {trip.endKm.toLocaleString('pt-BR')} km</p>
        </IonCardContent></IonCard>
      ))}
      <h2 className="history-heading top-gap">Manutenções realizadas</h2>
      {services.length === 0 ? <p className="muted">Nenhum serviço registrado ainda.</p> : services.map(service => (
        <IonCard key={service.id}><IonCardContent>
          <strong>{service.name}</strong>
          <p className="muted small">{new Date(service.date).toLocaleString('pt-BR')} • {service.km.toLocaleString('pt-BR')} km</p>
          <div className="history-row"><span>{service.notes || 'Sem observações'}</span><strong>{service.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></div>
        </IonCardContent></IonCard>
      ))}
    </Page>
  );
};
export default HistoryPage;