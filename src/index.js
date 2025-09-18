import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { LinksProvider } from './contexts/LinksContext';
import CssBaseline from '@mui/material/CssBaseline';

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <CssBaseline />
    <LinksProvider>
      <App />
    </LinksProvider>
  </React.StrictMode>
);
