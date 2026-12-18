import { Capacitor, registerPlugin } from '@capacitor/core';

export interface PairedBluetoothDevice {
  name: string;
  address: string;
}

interface BluetoothSerialPlugin {
  getPairedDevices(): Promise<{ devices: PairedBluetoothDevice[] }>;
  connect(options: { address: string }): Promise<void>;
  sendCommand(options: { command: string; timeoutMs?: number }): Promise<{ response: string }>;
  disconnect(): Promise<void>;
}

// Plugin nativo criado para Bluetooth clássico SPP (RFCOMM), usado por muitos ELM327.
const BluetoothSerial = registerPlugin<BluetoothSerialPlugin>('BluetoothSerial');
let connected = false;

function ensureAndroid(): void {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('A conexão ELM327 Bluetooth clássico está disponível na versão Android instalada.');
  }
}

export async function getPairedDevices(): Promise<PairedBluetoothDevice[]> {
  ensureAndroid();
  const result = await BluetoothSerial.getPairedDevices();
  return result.devices;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function command(commandText: string, timeoutMs = 3500): Promise<string> {
  const result = await BluetoothSerial.sendCommand({ command: commandText, timeoutMs });
  return result.response.replace(/\s+/g, '').toUpperCase();
}

export async function connectElm327(address: string): Promise<void> {
  ensureAndroid();
  await BluetoothSerial.connect({ address });
  connected = true;
  try {
    await command('ATZ', 6000);
    await wait(1200);
    await command('ATE0'); // Desativa o eco dos comandos.
    await command('ATL0'); // Desativa quebras de linha extras.
    await command('ATS0'); // Remove espaços na resposta.
    await command('ATH0'); // Oculta cabeçalhos CAN.
    await command('ATSP0'); // Seleção automática do protocolo OBD-II.
  } catch (error) {
    connected = false;
    await BluetoothSerial.disconnect();
    throw error;
  }
}

export async function disconnectElm327(): Promise<void> {
  ensureAndroid();
  await BluetoothSerial.disconnect();
  connected = false;
}

export function isElmConnected(): boolean {
  return connected;
}

function findPid(response: string, pid: string, bytes: number): number[] | null {
  const marker = `41${pid}`;
  const index = response.indexOf(marker);
  if (index < 0) return null;
  const data = response.slice(index + marker.length, index + marker.length + bytes * 2);
  if (data.length !== bytes * 2 || !/^[0-9A-F]+$/.test(data)) return null;
  return Array.from({ length: bytes }, (_, i) => parseInt(data.slice(i * 2, i * 2 + 2), 16));
}

export interface ObdTelemetry {
  rpm: number | null;
  speedKmh: number | null;
  coolantCelsius: number | null;
  odometerKm: number | null;
  updatedAt: string;
}

export async function readTelemetry(): Promise<ObdTelemetry> {
  ensureAndroid();
  if (!connected) throw new Error('Conecte o adaptador ELM327 antes de ler os dados.');

  const rpmResponse = await command('010C');
  const rpmBytes = findPid(rpmResponse, '0C', 2);
  const speedResponse = await command('010D');
  const speedBytes = findPid(speedResponse, '0D', 1);
  const tempResponse = await command('0105');
  const tempBytes = findPid(tempResponse, '05', 1);
  // PID 01A6 (odômetro) só existe/suporta em parte dos veículos e módulos.
  let odometerKm: number | null = null;
  try {
    const odoResponse = await command('01A6');
    const odoBytes = findPid(odoResponse, 'A6', 4);
    if (odoBytes) {
      const raw = (odoBytes[0] * 0x1000000) + (odoBytes[1] * 0x10000) + (odoBytes[2] * 0x100) + odoBytes[3];
      odometerKm = raw / 10;
    }
  } catch {
    // A ausência deste PID não impede a leitura dos demais parâmetros.
  }

  return {
    rpm: rpmBytes ? ((rpmBytes[0] * 256 + rpmBytes[1]) / 4) : null,
    speedKmh: speedBytes ? speedBytes[0] : null,
    coolantCelsius: tempBytes ? tempBytes[0] - 40 : null,
    odometerKm,
    updatedAt: new Date().toISOString(),
  };
}

export async function readOdometerKm(): Promise<number | null> {
  const telemetry = await readTelemetry();
  return telemetry.odometerKm;
}
