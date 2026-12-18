import React from 'react';
import { IonPage, IonContent, IonCard, IonCardContent, IonIcon, IonInput, IonButton, IonText } from '@ionic/react';
import { carSport } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

const Login: React.FC = () => {
  const history = useHistory();
  return (
    <IonPage>
      <IonContent className="login-screen">
        <div className="login-wrap">
          <div className="brand-mark"><IonIcon icon={carSport}/></div>
          <h1>AutoCare</h1>
          <p className="muted">Cuidando do seu veículo antes que ele precise parar.</p>
          <IonCard>
            <IonCardContent>
              <h2>Bem-vindo!</h2>
              <p className="muted">Acesse a demonstração do aplicativo.</p>
              <IonInput label="E-mail" labelPlacement="stacked" type="email" placeholder="seu@email.com" fill="outline"/>
              <IonInput className="input-gap" label="Senha" labelPlacement="stacked" type="password" placeholder="Sua senha" fill="outline"/>
              <IonButton expand="block" className="top-gap" onClick={() => history.replace('/app/home')}>Entrar no AutoCare</IonButton>
              <IonText color="medium"><p className="demo-note">Modo demonstração: não há autenticação real nesta versão.</p></IonText>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};
export default Login;