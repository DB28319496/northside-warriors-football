import { createContext, useContext, useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || '';
const SiteContext = createContext({});

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/settings`)
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, []);

  const refresh = async () => {
    const res = await fetch(`${API}/api/settings`);
    const data = await res.json();
    setSettings(data);
  };

  return (
    <SiteContext.Provider value={{ settings, loaded, refresh }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
