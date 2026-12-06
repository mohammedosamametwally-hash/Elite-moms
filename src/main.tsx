import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './ui/theme';
import { App } from './App';
import { startSync } from './core/sync/syncEngine';
import { calendarEvents } from './core/calendar/calendar';

startSync();
// «سنة مع طفلي» was removed: drop its still-planned calendar items (done ones stay as history).
calendarEvents.removeMany(calendarEvents.all().filter((e) => e.planId === 'program' && e.status === 'planned').map((e) => e.id));
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
