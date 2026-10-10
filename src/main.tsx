import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/index.css';
import { App } from './app/App';
import { dropOfflineCopy, keepCurrent } from './app/keep-current';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

// Nothing of the app is kept in the browser: every opening loads it from the
// server. A copy that stays open looks for a newer build each time it comes to
// the front (see app/keep-current.ts).
dropOfflineCopy();
if (import.meta.env.PROD) keepCurrent(__BUILD__);
