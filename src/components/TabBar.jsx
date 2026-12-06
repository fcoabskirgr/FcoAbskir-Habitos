import { IconToday, IconHabits, IconIdentity, IconBreak, IconSettings } from './Icons.jsx';

export const TABS = [
  { id: 'hoy', label: 'Hoy', Icon: IconToday },
  { id: 'habitos', label: 'Hábitos', Icon: IconHabits },
  { id: 'identidad', label: 'Identidad', Icon: IconIdentity },
  { id: 'romper', label: 'Romper', Icon: IconBreak },
  { id: 'ajustes', label: 'Ajustes', Icon: IconSettings },
];

export default function TabBar({ tab, onChange }) {
  return (
    <nav className="tabbar" aria-label="Secciones">
      <div className="tabbar-inner">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`tab${tab === id ? ' active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => onChange(id)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
