import React, { useState } from 'react';
import { IonButton, IonCard, IonCardContent, IonInput, IonSelect, IonSelectOption, IonToast } from '@ionic/react';
import Page from '../components/Page';
import { useData } from '../context/DataContext';

const VehiclePage: React.FC = () => {
  const { data, addVehicle, updateVehicle } = useData();
  const current = data.vehicles[0];
  const [brand, setBrand] = useState(current?.brand ?? '');
  const [model, setModel] = useState(current?.model ?? '');
  const [year, setYear] = useState(String(current?.year ?? new Date().getFullYear()));
  const [plate, setPlate] = useState(current?.plate ?? '');
  const [fuel, setFuel] = useState(current?.fuel ?? 'Gasolina');
  const [km, setKm] = useState(String(current?.currentKm ?? 0));
  const [toast, setToast] = useState(false);

  const save = () => {
    const parsedYear = Number(year);
    const parsedKm = Number(km);
    if (!brand.trim() || !model.trim() || !plate.trim() || !Number.isFinite(parsedYear) || !Number.isFinite(parsedKm) || parsedKm < 0) return;
    const vehicle = { id: current?.id ?? '', name: `${brand} ${model}`, brand: brand.trim(), model: model.trim(), year: parsedYear, plate: plate.trim().toUpperCase(), fuel, currentKm: parsedKm };
    if (current) updateVehicle(vehicle); else addVehicle(vehicle);
    setToast(true);
  };

  return (
    <Page title="Meu veículo">
      <p className="muted">Mantenha os dados do veículo atualizados. A quilometragem será atualizada também a cada viagem finalizada.</p>
      <IonCard><IonCardContent>
        <IonInput label="Marca" labelPlacement="stacked" fill="outline" value={brand} onIonInput={e => setBrand(e.detail.value ?? '')} placeholder="Ex.: Volkswagen"/>
        <IonInput className="input-gap" label="Modelo" labelPlacement="stacked" fill="outline" value={model} onIonInput={e => setModel(e.detail.value ?? '')} placeholder="Ex.: Fusca"/>
        <IonInput className="input-gap" label="Ano" labelPlacement="stacked" type="number" fill="outline" value={year} onIonInput={e => setYear(e.detail.value ?? '')}/>
        <IonInput className="input-gap" label="Placa" labelPlacement="stacked" fill="outline" value={plate} onIonInput={e => setPlate(e.detail.value ?? '')}/>
        <IonSelect className="input-gap" label="Combustível" labelPlacement="stacked" fill="outline" value={fuel} onIonChange={e => setFuel(e.detail.value)}>
          {['Gasolina', 'Etanol', 'Flex', 'Diesel', 'GNV', 'Elétrico', 'Híbrido'].map(x => <IonSelectOption key={x} value={x}>{x}</IonSelectOption>)}
        </IonSelect>
        <IonInput className="input-gap" label="Hodômetro atual (km)" labelPlacement="stacked" type="number" fill="outline" value={km} onIonInput={e => setKm(e.detail.value ?? '')}/>
        <IonButton expand="block" className="top-gap" onClick={save}>Salvar veículo</IonButton>
      </IonCardContent></IonCard>
      <IonToast isOpen={toast} message="Dados do veículo salvos!" duration={2200} onDidDismiss={() => setToast(false)}/>
    </Page>
  );
};
export default VehiclePage;