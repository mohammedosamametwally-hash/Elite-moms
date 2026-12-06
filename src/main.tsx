import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './ui/theme';
import { App } from './App';
import { startSync } from './core/sync/syncEngine';

startSync();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
