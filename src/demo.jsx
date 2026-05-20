import React from 'react';
import { createRoot } from 'react-dom/client';
import { ChatWidget } from './index.js';

// Local dev demo — mount the widget into the page
createRoot(document.getElementById('root')).render(
  <ChatWidget
    publicToken={import.meta.env.VITE_PUBLIC_TOKEN || 'YOUR_PUBLIC_TOKEN_HERE'}
    agentUrl={import.meta.env.VITE_AGENT_URL || 'http://localhost:8000'}
    agentName="Support Bot"
    theme={{ accent: '#6366f1' }}
  />
);
