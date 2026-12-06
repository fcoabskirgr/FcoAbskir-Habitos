import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { requestPersistence } from './db/database.js';
import './styles.css';

createRoot(document.getElementById('root')).render(<App />);

requestPersistence();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin service worker la app funciona igual, solo que no abre sin internet.
    });
  });
}
