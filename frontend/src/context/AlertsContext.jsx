import { createContext, useContext, useState } from 'react';

const AlertsContext = createContext({ alertCount: 0, setAlertCount: () => {} });

export function AlertsProvider({ children }) {
  const [alertCount, setAlertCount] = useState(0);
  return (
    <AlertsContext.Provider value={{ alertCount, setAlertCount }}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  return useContext(AlertsContext);
}
