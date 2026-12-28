import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {
  initAppVersionAutoUpdate,
  setRegisteredServiceWorker,
} from './utils/appVersionUpdate';

initAppVersionAutoUpdate();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker
        .register('/sw.js', {scope: '/', updateViaCache: 'none'})
        .then((registration) => {
          setRegisteredServiceWorker(registration);
          registration.update().catch(() => {});
        })
        .catch(() => {
          // Service worker registration failed silently
        });
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
