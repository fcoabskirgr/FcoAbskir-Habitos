import { useEffect, useState } from 'react';
import { useData, useToday } from './hooks/useData.js';
import { ToastProvider } from './components/ui.jsx';
import TabBar from './components/TabBar.jsx';
import Today from './screens/Today.jsx';
import Habits from './screens/Habits.jsx';
import Identity from './screens/Identity.jsx';
import BreakHabits from './screens/BreakHabits.jsx';
import Settings from './screens/Settings.jsx';
import Onboarding from './screens/Onboarding.jsx';

function Shell({ data }) {
  const today = useToday();
  const [tab, setTab] = useState('hoy');
  const goTo = (t) => {
    setTab(t);
    window.scrollTo(0, 0);
  };
  return (
    <div className="app">
      {tab === 'hoy' && <Today data={data} today={today} goTo={goTo} />}
      {tab === 'habitos' && <Habits data={data} today={today} />}
      {tab === 'identidad' && <Identity data={data} today={today} />}
      {tab === 'romper' && <BreakHabits data={data} today={today} />}
      {tab === 'ajustes' && <Settings data={data} />}
      <TabBar tab={tab} onChange={goTo} />
    </div>
  );
}

export default function App() {
  const data = useData();
  const theme = (data.settings && data.settings.theme) || 'system';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  if (!data.loaded) return <div className="splash">Cargando…</div>;
  if (data.error) {
    return (
      <div className="splash" style={{ padding: 24, textAlign: 'center' }}>
        <div>
          <p>No se pudo abrir la base de datos local.</p>
          <p className="small">{data.error}</p>
          <p className="small">Si estás en modo de navegación privada, ábrela en una ventana normal de Safari.</p>
        </div>
      </div>
    );
  }
  return <ToastProvider>{data.settings && data.settings.onboarded ? <Shell data={data} /> : <Onboarding data={data} />}</ToastProvider>;
}
