import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export async function notifyMaintenance(title: string, body: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    console.info(`[AutoCare — aviso] ${title}: ${body}`);
    return;
  }

  try {
    let permission = await LocalNotifications.checkPermissions();
    if (permission.display !== 'granted') {
      permission = await LocalNotifications.requestPermissions();
    }
    if (permission.display !== 'granted') return;

    await LocalNotifications.schedule({
      notifications: [{
        id: Math.floor(Date.now() % 2147483000),
        title,
        body,
        schedule: { at: new Date(Date.now() + 1000) },
      }],
    });
  } catch (error) {
    console.error('Falha ao gerar notificação local.', error);
  }
}