import { createContext, useContext, useState } from 'react';

const AlertsContext = createContext({
  alertCount: 0,
  setAlertCount: () => {},
  alertsOpen: false,
  setAlertsOpen: () => {},
});

export function AlertsProvider({ children }) {
  const [alertCount, setAlertCount] = useState(0);
  const [alertsOpen, setAlertsOpen] = useState(false);
  return (
    <AlertsContext.Provider value={{ alertCount, setAlertCount, alertsOpen, setAlertsOpen }}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  return useContext(AlertsContext);
}
