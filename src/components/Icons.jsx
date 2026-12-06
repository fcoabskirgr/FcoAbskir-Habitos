// Íconos lineales (estilo de la marca: trazo fino, sin relleno).
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const IconToday = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 12.2l2.4 2.4 4.6-5" />
  </svg>
);
export const IconHabits = () => (
  <svg {...base}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1.3" />
    <circle cx="4.5" cy="12" r="1.3" />
    <circle cx="4.5" cy="18" r="1.3" />
  </svg>
);
export const IconIdentity = () => (
  <svg {...base}>
    <circle cx="12" cy="8.5" r="3.8" />
    <path d="M4.5 20c1.2-3.7 4-5.6 7.5-5.6s6.3 1.9 7.5 5.6" />
  </svg>
);
export const IconBreak = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M6 6l12 12" />
  </svg>
);
export const IconSettings = () => (
  <svg {...base}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);
export const IconCheck = ({ color = '#fff' }) => (
  <svg {...base} stroke={color} strokeWidth={2.6}>
    <path d="M5.5 12.5l4 4 9-9.5" />
  </svg>
);
export const IconTwo = ({ color = '#fff' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <text x="12" y="16.5" textAnchor="middle" fontSize="13" fontWeight="700" fill={color} fontFamily="Montserrat, sans-serif">
      2'
    </text>
  </svg>
);
export const IconDash = ({ color = 'currentColor' }) => (
  <svg {...base} stroke={color} strokeWidth={2.4}>
    <path d="M7 12h10" />
  </svg>
);
export const IconPlus = () => (
  <svg {...base} strokeWidth={2.2}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconTrash = () => (
  <svg {...base}>
    <path d="M4 7h16M9 7V4.8h6V7M6.5 7l1 12.5h9l1-12.5" />
  </svg>
);
export const IconChevron = () => (
  <svg {...base}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
