import React, { useState } from 'react';
import { IonButton, IonCard, IonCardContent, IonInput, IonModal, IonSelect, IonSelectOption, IonTextarea, IonToast } from '@ionic/react';
import Page from '../components/Page';
import StatusPill from '../components/StatusPill';
import { useData } from '../context/DataContext';
import { checkMaintenance, formatDate } from '../services/maintenance';

const MaintenancePage: React.FC = () => {
  const { data, addMaintenance, addService } = useData();
  const vehicle = data.vehicles[0];
  const [showNew, setShowNew] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [serviceKm, setServiceKm] = useState(String(vehicle?.currentKm ?? ''));
  const [serviceCost, setServiceCost] = useState('0');
  const [serviceNotes, setServiceNotes] = useState('');
  const [newName, setNewName] = useState('');
  const [newKm, setNewKm] = useState('5000');
  const [newMonths, setNewMonths] = useState('6');
  const [toast, setToast] = useState('');

  const recordService = () => {
    const item = data.maintenances.find(m => m.id === selectedId);
    const km = Number(serviceKm);
    const cost = Number(serviceCost);
    if (!item || !vehicle || !Number.isFinite(km) || km > vehicle.currentKm || km < item.lastKm || !Number.isFinite(cost) || cost < 0) {
      setToast('Confira o serviço, a quilometragem e o custo informado.');
      return;
    }
    addService({ vehicleId: vehicle.id, maintenanceId: item.id, name: item.name, date: new Date().toISOString(), km, cost, notes: serviceNotes });
    setSelectedId('');
    setServiceNotes('');
    setToast('Manutenção registrada. Próximo ciclo atualizado!');
  };

  const createMaintenance = () => {
    if (!vehicle || !newName.trim() || (!Number(newKm) && !Number(newMonths))) return;
    addMaintenance({ vehicleId: vehicle.id, name: newName.trim(), lastKm: vehicle.currentKm, lastDate: new Date().toISOString(), intervalKm: Number(newKm) || undefined, intervalMonths: Number(newMonths) || undefined });
    setNewName(''); setShowNew(false); setToast('Item de manutenção cadastrado.');
  };

  return (
    <Page title="Plano de manutenção">
      {!vehicle ? <p>Cadastre um veículo primeiro.</p> : <>
        <p className="muted">O alerta considera o primeiro limite atingido: quilometragem ou tempo.</p>
        {data.maintenances.filter(m => m.vehicleId === vehicle.id).map(item => {
          const check = checkMaintenance(item, vehicle.currentKm);
          return <IonCard key={item.id} className="list-card"><IonCardContent>
            <div className="maintenance-row"><div><strong>{item.name}</strong><p className="muted small">Última: {item.lastKm.toLocaleString('pt-BR')} km • {formatDate(new Date(item.lastDate))}</p></div><StatusPill status={check.status}/></div>
            <div className="due-details">
              {check.nextKm !== undefined && <span>Próxima: {check.nextKm.toLocaleString('pt-BR')} km {check.kmRemaining !== undefined ? `(${check.kmRemaining.toLocaleString('pt-BR')} km restantes)` : ''}</span>}
              {check.nextDate && <span>Prazo: {formatDate(check.nextDate)} {check.daysRemaining !== undefined ? `(${check.daysRemaining} dias)` : ''}</span>}
              {check.reasons.length > 0 && <span className="error-text">{check.reasons.join(' e ')}</span>}
            </div>
            <IonButton size="small" fill="outline" onClick={() => { setSelectedId(item.id); setServiceKm(String(vehicle.currentKm)); }}>Registrar serviço realizado</IonButton>
          </IonCardContent></IonCard>;
        })}
        <IonButton expand="block" fill="outline" onClick={() => setShowNew(true)}>Adicionar item de manutenção</IonButton>
      </>}
      <IonModal isOpen={!!selectedId} onDidDismiss={() => setSelectedId('')}>
        <div className="modal-content"><h2>Registrar manutenção</h2>
          <IonInput label="Quilometragem do serviço" labelPlacement="stacked" type="number" fill="outline" value={serviceKm} onIonInput={e => setServiceKm(e.detail.value ?? '')}/>
          <IonInput className="input-gap" label="Custo (R$)" labelPlacement="stacked" type="number" fill="outline" value={serviceCost} onIonInput={e => setServiceCost(e.detail.value ?? '')}/>
          <IonTextarea className="input-gap" label="Observações" labelPlacement="stacked" fill="outline" value={serviceNotes} onIonInput={e => setServiceNotes(e.detail.value ?? '')}/>
          <IonButton expand="block" className="top-gap" onClick={recordService}>Salvar serviço</IonButton>
          <IonButton expand="block" fill="clear" onClick={() => setSelectedId('')}>Cancelar</IonButton>
        </div>
      </IonModal>
      <IonModal isOpen={showNew} onDidDismiss={() => setShowNew(false)}>
        <div className="modal-content"><h2>Novo item</h2>
          <IonInput label="Nome do serviço" labelPlacement="stacked" fill="outline" value={newName} onIonInput={e => setNewName(e.detail.value ?? '')}/>
          <IonInput className="input-gap" label="Intervalo em km (0 se não usar)" type="number" labelPlacement="stacked" fill="outline" value={newKm} onIonInput={e => setNewKm(e.detail.value ?? '')}/>
          <IonInput className="input-gap" label="Intervalo em meses (0 se não usar)" type="number" labelPlacement="stacked" fill="outline" value={newMonths} onIonInput={e => setNewMonths(e.detail.value ?? '')}/>
          <p className="muted small">O ciclo começa na quilometragem atual e na data de hoje.</p>
          <IonButton expand="block" onClick={createMaintenance}>Cadastrar</IonButton>
          <IonButton expand="block" fill="clear" onClick={() => setShowNew(false)}>Cancelar</IonButton>
        </div>
      </IonModal>
      <IonToast isOpen={!!toast} message={toast} duration={2500} onDidDismiss={() => setToast('')}/>
    </Page>
  );
};
export default MaintenancePage;