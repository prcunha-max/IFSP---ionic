import React from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

interface Props {
  title: string;
  children: React.ReactNode;
}
const Page: React.FC<Props> = ({ title, children }) => (
  <IonPage>
    <IonHeader>
      <IonToolbar color="primary">
        <IonTitle>{title}</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding page-content">{children}</IonContent>
  </IonPage>
);
export default Page;