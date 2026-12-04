import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonIcon,
  IonButton
} from '@ionic/react';

import {
  carSport,
  speedometer,
  water,
  alertCircle
  personCircle
} from 'ionicons/icons';

import './Tab1.css';

const Tab1: React.FC = () => {

  return (
    <IonPage>

      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>AutoCare</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">

        <div className="cabecalho">
          <h1>Olá, seja bem-vindo!</h1>
          <p>Cuide do seu veículo com a gente.</p>
        </div>

        <IonCard>
          <IonCardHeader>

            <IonIcon
              icon={carSport}
              className="icone-carro"
            />

            <IonCardSubtitle>Meu veículo</IonCardSubtitle>

            <IonCardTitle>Volkswagen Fusca</IonCardTitle>

          </IonCardHeader>

          <IonCardContent>

            <p>Ano: 1980</p>

            <p>Placa: ABC-1234</p>

            <div className="quilometragem">
              <IonIcon icon={speedometer} />
              <strong>85.000 km</strong>
            </div>

          </IonCardContent>
        </IonCard>

        <h2>Próximas manutenções</h2>

        <IonCard>
          <IonCardContent>

            <div className="manutencao">
              <IonIcon icon={water} color="primary" />

              <div>
                <strong>Troca de óleo</strong>
                <p>Próxima revisão: 90.000 km</p>
              </div>

            </div>

          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent>

            <div className="manutencao">
              <IonIcon icon={alertCircle} color="warning" />

              <div>
                <strong>Revisão dos freios</strong>
                <p>Verificar sistema de frenagem</p>
              </div>

            </div>

          </IonCardContent>
        </IonCard>

        <IonButton expand="block" routerLink="/tab2">
          Consultar manutenções
        </IonButton>
        <IonButton expand="block" routerLink="/login" color="primary">
        expand="block"
        routerLink="/login"
        color="primary"
         <IonIcon
        icon={personCircle}
        slot="start"
        />

         Login
        </IonButton>
      </IonContent>

    </IonPage>
  );
};

export default Tab1;