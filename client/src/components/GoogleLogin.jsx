import { useEffect } from 'react';
import api from '../services/api';

// This component renders the Google Sign-In button using Google's Identity Services.
// It expects VITE_GOOGLE_CLIENT_ID to be set in client/.env

const GoogleLogin = () => { 
  useEffect(() => {
    // Load script if not present
    const id = 'google-identity';
    if (!document.getElementById(id)) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.id = id;
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
      script.onload = () => initGSI();
    } else {
      initGSI();
    }

    function initGSI() {
      if (!window.google || !window.google.accounts || !window.google.accounts.id) return;
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      // Debug: log client id and origin to help diagnose origin/client mismatches
      console.log('GoogleLogin debug - VITE_GOOGLE_CLIENT_ID:', clientId);
      console.log('GoogleLogin debug - window.location.origin:', window.location.origin);
      if (!clientId) console.warn('VITE_GOOGLE_CLIENT_ID not set - Google sign-in will fail');
      if (!clientId) return console.warn('VITE_GOOGLE_CLIENT_ID not set');

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          // response.credential contains the ID token (JWT) from Google
          try {
            const res = await api.post('/auth/google', { id_token: response.credential });
            console.log('GoogleLogin - backend response:', res.data);
            // Backend returns our app JWT token
            if (res.data?.token) {
              localStorage.setItem('token', res.data.token);
              // reload so AuthContext picks up token and loads user
              window.location.reload();
            }
          } catch (err) {
            console.error('Google login failed', err);
          }
        }
      });

      // Render the button into a div with id 'google-signin'
      window.google.accounts.id.renderButton(
        document.getElementById('google-signin'),
        { theme: 'outline', size: 'large' }
      );
    }
  }, []);

  return <div id="google-signin" />;
};

export default GoogleLogin;
