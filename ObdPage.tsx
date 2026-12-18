import React, { useCallback, useEffect, useState } from 'react';
import { IonButton, IonCard, IonCardContent, IonItem, IonLabel, IonList, IonSpinner, IonToast } from '@ionic/react';
import { bluetooth, bluetoothOutline, refreshOutline, powerOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import Page from '../components/Page';
import { getPairedDevices, connectElm327, disconnectElm327, isElmConnected, readTelemetry, type ObdTelemetry, type PairedBluetoothDevice } from '../services/obd';

const ObdPage: React.FC = () => {
  const [devices, setDevices] = useState<PairedBluetoothDevice[]>([]);
  const [connected, setConnected] = useState(isElmConnected());
  const [busy, setBusy] = useState(false);
  const [telemetry, setTelemetry] = useState<ObdTelemetry | null>(null);
  const [toast, setToast] = useState('');

  const loadDevices = useCallback(async () => {
    setBusy(true);
    try {
      const paired = await getPairedDevices();
      setDevices(paired);
      if (paired.length === 0) setToast('Nenhum dispositivo pareado. Pareie o ELM327 nas configurações Bluetooth do Android.');
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Não foi possível listar os dispositivos Bluetooth.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { void loadDevices(); }, [loadDevices]);

  const connect = async (device: PairedBluetoothDevice) => {
    setBusy(true);
    try {
      await connectElm327(device.address);
      setConnected(true);
      setToast(`Conectado a ${device.name || 'ELM327'}.`);
      const data = await readTelemetry();
      setTelemetry(data);
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Falha ao conectar. Confira se o adaptador está ligado e pareado.');
    } finally { setBusy(false); }
  };

  const refresh = async () => {
    setBusy(true);
    try {
      const data = await readTelemetry();
      setTelemetry(data);
      setToast('Dados OBD-II atualizados.');
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Não foi possível ler os dados do veículo.');
    } finally { setBusy(false); }
  };

  const disconnect = async () => {
    setBusy(true);
    try {
      await disconnectElm327();
      setConnected(false);
      setTelemetry(null);
      setToast('Adaptador desconectado.');
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Não foi possível desconectar.');
    } finally { setBusy(false); }
  };

  const metric = (label: string, value: string) => (
    <div className="obd-metric"><span>{label}</span><strong>{value}</strong></div>
  );

  return (
    <Page title="Conexão OBD-II">
      <IonCard><IonCardContent>
        <div className="obd-heading"><IonIcon icon={bluetooth} /><div><strong>Adaptador ELM327</strong><p className="muted small">Bluetooth clássico • SPP / RFCOMM</p></div><span className={`connection-dot ${connected ? 'online' : ''}`}/></div>
        <p className="muted small">Primeiro, pareie o adaptador nas configurações Bluetooth do Android. Depois, atualize a lista abaixo.</p>
        {!connected ? <IonButton expand="block" onClick={loadDevices} disabled={busy}><IonIcon icon={refreshOutline} slot="start"/>Atualizar dispositivos pareados</IonButton> : <IonButton expand="block" color="danger" fill="outline" onClick={disconnect} disabled={busy}><IonIcon icon={powerOutline} slot="start"/>Desconectar</IonButton>}
        {busy && <div className="busy-line"><IonSpinner name="crescent"/><span>Comunicando com o adaptador...</span></div>}
      </IonCardContent></IonCard>

      {!connected && <>
        <h2 className="history-heading">Dispositivos pareados</h2>
        {devices.length === 0 ? <p className="muted small">Nenhum adaptador listado. Confirme o pareamento nas configurações do Android.</p> : <IonList inset>
          {devices.map(device => <IonItem key={device.address} button onClick={() => connect(device)}>
            <IonIcon icon={bluetoothOutline} slot="start" color="primary"/><IonLabel><strong>{device.name || 'Dispositivo sem nome'}</strong><p>{device.address}</p></IonLabel>
          </IonItem>)}
        </IonList>}
      </>}

      {connected && <>
        <div className="section-heading"><h2>Dados do veículo</h2><IonButton fill="clear" onClick={refresh} disabled={busy}>Atualizar</IonButton></div>
        <div className="obd-grid">
          {metric('Rotação do motor', telemetry?.rpm != null ? `${Math.round(telemetry.rpm)} RPM` : 'Não disponível')}
          {metric('Velocidade', telemetry?.speedKmh != null ? `${telemetry.speedKmh} km/h` : 'Não disponível')}
          {metric('Temperatura do motor', telemetry?.coolantCelsius != null ? `${telemetry.coolantCelsius} °C` : 'Não disponível')}
          {metric('Hodômetro OBD', telemetry?.odometerKm != null ? `${telemetry.odometerKm.toLocaleString('pt-BR')} km` : 'Não suportado')}
        </div>
        {telemetry?.updatedAt && <p className="muted small">Última leitura: {new Date(telemetry.updatedAt).toLocaleTimeString('pt-BR')}</p>}
        {telemetry?.odometerKm == null && <p className="muted small">Este veículo não informou o PID de odômetro. Continue usando o registro manual do hodômetro nas viagens.</p>}
      </>}
      <IonCard><IonCardContent><strong>Importante</strong><p className="muted small">A disponibilidade dos parâmetros depende do veículo, da central eletrônica e da qualidade do adaptador. Não use a tela para interagir com o celular enquanto dirige. Faça leituras com o veículo parado.</p></IonCardContent></IonCard>
      <IonToast isOpen={!!toast} message={toast} duration={3000} onDidDismiss={() => setToast('')}/>
    </Page>
  );
};
export default ObdPage;
