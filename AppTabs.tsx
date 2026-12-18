import React from 'react';
import {
  IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, IonRouterOutlet,
} from '@ionic/react';
import { Route, Redirect } from 'react-router-dom';
import { homeOutline, carSportOutline, speedometerOutline, constructOutline, timeOutline, bluetoothOutline } from 'ionicons/icons';
import Dashboard from '../pages/Dashboard';
import VehiclePage from '../pages/VehiclePage';
import TripPage from '../pages/TripPage';
import MaintenancePage from '../pages/MaintenancePage';
import HistoryPage from '../pages/HistoryPage';
import ObdPage from '../pages/ObdPage';

const AppTabs: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route exact path="/app/home" component={Dashboard} />
      <Route exact path="/app/vehicle" component={VehiclePage} />
      <Route exact path="/app/trip" component={TripPage} />
      <Route exact path="/app/maintenance" component={MaintenancePage} />
      <Route exact path="/app/history" component={HistoryPage} />
      <Route exact path="/app/obd" component={ObdPage} />
      <Route exact path="/app"><Redirect to="/app/home" /></Route>
    </IonRouterOutlet>
    <IonTabBar slot="bottom">
      <IonTabButton tab="home" href="/app/home"><IonIcon icon={homeOutline}/><IonLabel>Início</IonLabel></IonTabButton>
      <IonTabButton tab="vehicle" href="/app/vehicle"><IonIcon icon={carSportOutline}/><IonLabel>Veículo</IonLabel></IonTabButton>
      <IonTabButton tab="trip" href="/app/trip"><IonIcon icon={speedometerOutline}/><IonLabel>Uso</IonLabel></IonTabButton>
      <IonTabButton tab="maintenance" href="/app/maintenance"><IonIcon icon={constructOutline}/><IonLabel>Serviços</IonLabel></IonTabButton>
      <IonTabButton tab="history" href="/app/history"><IonIcon icon={timeOutline}/><IonLabel>Histórico</IonLabel></IonTabButton>
      <IonTabButton tab="obd" href="/app/obd"><IonIcon icon={bluetoothOutline}/><IonLabel>OBD-II</IonLabel></IonTabButton>
    </IonTabBar>
  </IonTabs>
);

export default AppTabs;