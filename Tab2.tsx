import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonBadge,
  IonIcon
} from '@ionic/react';

import {
  water,
  construct,
  disc,
  calendar
} from 'ionicons/icons';

import './Tab2.css';

const Tab2: React.FC = () => {

  return (
    <IonPage>

      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Manutenções</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">

        <h1>Plano de manutenção</h1>

        <p>Acompanhe os cuidados com seu veículo.</p>

        <IonCard>
          <IonCardHeader>

            <IonIcon icon={water} className="icone-servico" />

            <IonCardTitle>Troca de óleo</IonCardTitle>

            <IonCardSubtitle>
              Lubrificação do motor
            </IonCardSubtitle>

          </IonCardHeader>

          <IonCardContent>

            <p>Intervalo: 5.000 km</p>

            <p>Próxima troca: 90.000 km</p>

            <IonBadge color="success">Em dia</IonBadge>

          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>

            <IonIcon icon={disc} className="icone-servico" />

            <IonCardTitle>Revisão dos freios</IonCardTitle>

            <IonCardSubtitle>
              Verificação do sistema de frenagem
            </IonCardSubtitle>

          </IonCardHeader>

          <IonCardContent>

            <p>Última revisão: 80.000 km</p>

            <IonBadge color="warning">Verificar</IonBadge>

          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardHeader>

            <IonIcon icon={construct} className="icone-servico" />

            <IonCardTitle>Revisão geral</IonCardTitle>

            <IonCardSubtitle>
              Inspeção preventiva do veículo
            </IonCardSubtitle>

          </IonCardHeader>

          <IonCardContent>

            <p>Próxima revisão: 90.000 km</p>

            <IonBadge color="success">Programada</IonBadge>

          </IonCardContent>
        </IonCard>

        <div className="aviso">
          <IonIcon icon={calendar} />
          <p>
            Mantenha suas manutenções atualizadas
            para preservar seu veículo.
          </p>
        </div>

      </IonContent>

    </IonPage>
  );
};

export default Tab2;