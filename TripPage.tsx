import React, { useState } from 'react';
import { IonButton, IonCard, IonCardContent, IonInput, IonToast } from '@ionic/react';
import Page from '../components/Page';
import { useData } from '../context/DataContext';
import { notifyMaintenance } from '../services/notifications';
import { readOdometerKm } from '../services/obd';
import { checkMaintenance } from '../services/maintenance';

const TripPage: React.FC = () => {
  const { data, addTrip } = useData();
  const vehicle = data.vehicles[0];
  const [startKm, setStartKm] = useState(String(vehicle?.currentKm ?? ''));
  const [endKm, setEndKm] = useState('');
  const [startedAt, setStartedAt] = useState('');
  const [active, setActive] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [readingObd, setReadingObd] = useState(false);

  const importOdometer = async (target: 'start' | 'end') => {
    setReadingObd(true);
    try {
      const odometer = await readOdometerKm();
      if (odometer === null) {
        setError('O veículo não disponibilizou o PID de odômetro. Informe o valor manualmente.');
      } else if (target === 'start') {
        setStartKm(String(Math.round(odometer * 10) / 10));
        setError('');
      } else {
        setEndKm(String(Math.round(odometer * 10) / 10));
        setError('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível ler o hodômetro OBD.');
    } finally {
      setReadingObd(false);
    }
  };

  const startTrip = () => {
    const value = Number(startKm);
    if (!vehicle || !Number.isFinite(value) || value < vehicle.currentKm) {
      setError(`Informe um hodômetro igual ou superior a ${vehicle?.currentKm ?? 0} km.`);
      return;
    }
    setStartedAt(new Date().toISOString());
    setActive(true);
    setError('');
    setToast('Saída registrada. Boa viagem!');
  };

  const finishTrip = async () => {
    const finalKm = Number(endKm);
    const initialKm = Number(startKm);
    if (!Number.isFinite(finalKm) || finalKm < initialKm) {
      setError('A quilometragem final deve ser maior ou igual à inicial.');
      return;
    }
    const endAt = new Date().toISOString();
    addTrip({ vehicleId: vehicle.id, startKm: initialKm, endKm: finalKm, startAt: startedAt, endAt });
    const distance = finalKm - initialKm;
    const affected = data.maintenances.filter(m => m.vehicleId === vehicle.id)
      .map(m => ({ m, status: checkMaintenance(m, finalKm).status }))
      .filter(x => x.status === 'overdue');
    for (const item of affected) {
      await notifyMaintenance('Manutenção necessária', `${item.m.name} atingiu o limite previsto. Consulte o AutoCare.`);
    }
    setActive(false);
    setEndKm('');
    setStartKm(String(finalKm));
    setError('');
    setToast(`Utilização finalizada: ${distance.toLocaleString('pt-BR')} km percorridos.`);
  };

  return (
    <Page title="Registrar utilização">
      {!vehicle ? <IonCard><IonCardContent>Cadastre um veículo antes de registrar uma utilização.</IonCardContent></IonCard> : <>
        <div className="trip-intro"><div className="trip-icon">↗</div><h2>{active ? 'Viagem em andamento' : 'Antes de sair'}</h2><p className="muted">{active ? 'Ao retornar, informe a quilometragem final.' : 'Informe o hodômetro para registrar a saída.'}</p></div>
        <IonCard><IonCardContent>
          <div className="field-caption">VEÍCULO</div><strong>{vehicle.brand} {vehicle.model} — {vehicle.plate}</strong>
          {!active ? <>
            <IonInput className="top-gap" label="Hodômetro inicial (km)" labelPlacement="stacked" type="number" fill="outline" value={startKm} onIonInput={e => setStartKm(e.detail.value ?? '')}/>
            <IonButton size="small" fill="clear" onClick={() => importOdometer('start')} disabled={readingObd}>Importar hodômetro do OBD-II</IonButton>
            <p className="muted small">Data e horário da saída: registrados automaticamente ao tocar no botão.</p>
            <IonButton expand="block" onClick={startTrip}>Registrar saída</IonButton>
          </> : <>
            <div className="trip-started"><span>Saída registrada em</span><strong>{new Date(startedAt).toLocaleString('pt-BR')}</strong><span>Hodômetro inicial</span><strong>{Number(startKm).toLocaleString('pt-BR')} km</strong></div>
            <IonInput className="top-gap" label="Hodômetro final (km)" labelPlacement="stacked" type="number" fill="outline" value={endKm} onIonInput={e => setEndKm(e.detail.value ?? '')} placeholder="Informe ao retornar"/>
            <IonButton size="small" fill="clear" onClick={() => importOdometer('end')} disabled={readingObd}>Importar hodômetro do OBD-II</IonButton>
            <p className="muted small">A data e o horário de chegada serão registrados ao finalizar.</p>
            <IonButton expand="block" color="success" onClick={finishTrip}>Finalizar utilização</IonButton>
          </>}
          {error && <p className="error-text">{error}</p>}
        </IonCardContent></IonCard>
      </>}
      <IonToast isOpen={!!toast} message={toast} duration={2600} onDidDismiss={() => setToast('')}/>
    </Page>
  );
};
export default TripPage;