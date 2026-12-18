import React from 'react';
import { IonApp, IonLoading } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import { useData } from './context/DataContext';
import Login from './pages/Login';
import AppTabs from './components/AppTabs';

const App: React.FC = () => {
  const { ready } = useData();

  if (!ready) return <IonApp><IonLoading isOpen message="Carregando AutoCare..." /></IonApp>;

  return (
    <IonApp>
      <IonReactRouter>
        <Route exact path="/login" component={Login} />
        <Route path="/app" component={AppTabs} />
        <Route exact path="/"><Redirect to="/login" /></Route>
        <Route><Redirect to="/login" /></Route>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;