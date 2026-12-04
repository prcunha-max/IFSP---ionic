
import {
  IonContent,
  IonPage,
  IonInput,
  IonButton,
  IonIcon,
  IonCheckbox,
  IonText,
  IonInputPasswordToggle
} from '@ionic/react';

import {
  carSport,
  mail,
  lockClosed
} from 'ionicons/icons';

import './Login.css';

const Login: React.FC = () => {

  return (
    <IonPage>

      <IonContent fullscreen className="login-content">

        <div className="login-container">

          {/* Logotipo e apresentação */}
          <div className="login-header">

            <IonIcon
              icon={carSport}
              className="login-logo"
            />

            <h1>AutoCare</h1>

            <p>
              Cuide do seu veículo.
              <br />
              Nós cuidamos dos lembretes!
            </p>

          </div>

          {/* Formulário de login */}
          <div className="login-form">

            <h2>Bem-vindo!</h2>

            <p>Entre na sua conta para continuar.</p>

            {/* Campo de e-mail */}
            <div className="campo-login">

              <IonText>
                <strong>E-mail</strong>
              </IonText>

              <IonInput
                type="email"
                placeholder="Digite seu e-mail"
                fill="outline"
              >
                <IonIcon
                  icon={mail}
                  slot="start"
                />
              </IonInput>

            </div>

            {/* Campo de senha */}
            <div className="campo-login">

              <IonText>
                <strong>Senha</strong>
              </IonText>

              <IonInput
                type="password"
                placeholder="Digite sua senha"
                fill="outline"
              >
                <IonIcon
                  icon={lockClosed}
                  slot="start"
                />
                <IonInputPasswordToggle slot="end" />
              </IonInput>

            </div>

            {/* Lembrar acesso */}
            <div className="opcoes-login">

              <IonCheckbox labelPlacement="end">
                Lembrar-me
              </IonCheckbox>

              <a href="/recuperar-senha">
                Esqueceu a senha?
              </a>

            </div>

            {/* Botão entrar */}
            <IonButton
              expand="block"
              className="botao-login"
              routerLink="/tab1"
            >
              Entrar
            </IonButton>

            {/* Cadastro */}
            <div className="cadastro-login">

              <p>
                Ainda não tem uma conta?
              </p>

              <a href="/cadastro">
                Criar conta
              </a>

            </div>

          </div>

          {/* Rodapé */}
          <div className="login-footer">

            <p>
              AutoCare - Manutenção Preventiva Veicular
            </p>

          </div>

        </div>

      </IonContent>

    </IonPage>
  );

};

export default Login;
