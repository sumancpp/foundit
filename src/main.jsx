import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* useTransitions={false}: page changes and sign in/out update together,
        so signing out on a private page goes to Home, not to the login page. */}
    <BrowserRouter useTransitions={false}>
      {/* AuthProvider wraps the app so every page can ask "who is signed in?" */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
