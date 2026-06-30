import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './styles/globals.css';
import './styles/variables.css';
import './styles/animations.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-center"
      toastOptions={{
        style: {
          background: 'rgba(0, 20, 35, 0.95)',
          color: '#c8f0ff',
          border: '1px solid rgba(0, 229, 255, 0.3)',
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: '12px',
          letterSpacing: '1px',
        },
        success: {
          iconTheme: { primary: '#00ff88', secondary: '#020c14' },
        },
        error: {
          iconTheme: { primary: '#ff2244', secondary: '#020c14' },
        },
      }}
    />
  </React.StrictMode>
);
