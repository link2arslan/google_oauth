import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Google OAuth routes
  app.get('/api/auth/google', (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const { state } = req.query;
    
    if (!clientId) {
      return res.status(500).send('Google OAuth not configured. Please add GOOGLE_CLIENT_ID to environment secrets.');
    }

    if (!state || typeof state !== 'string') {
      return res.status(400).send('Missing or invalid state parameter');
    }

    const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    const scope = 'email profile';
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&state=${encodeURIComponent(state)}`;
    
    res.redirect(authUrl);
  });

  app.get('/api/auth/google/callback', async (req, res) => {
    const { code, state } = req.query;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!code || !state || !clientId || !clientSecret) {
      return res.send(`
        <script>
          window.opener.postMessage({ type: 'GOOGLE_AUTH_ERROR', error: 'OAuth configuration error or missing state' }, window.location.origin);
          window.close();
        </script>
      `);
    }

    try {
      const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
      
      // Exchange code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      const tokens = await tokenResponse.json();

      if (!tokens.access_token) {
        throw new Error('Failed to get access token');
      }

      // Get user info
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      const userInfo = await userResponse.json();

      const user = {
        id: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      };

      // Validate state on client side by sending it back
      res.send(`
        <script>
          const state = '${(state as string).replace(/'/g, "\\'")}';
          const storedState = window.opener?.sessionStorage?.getItem('google_oauth_state');
          
          if (state !== storedState) {
            window.opener.postMessage({ type: 'GOOGLE_AUTH_ERROR', error: 'State validation failed (CSRF protection)' }, window.location.origin);
          } else {
            window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', user: ${JSON.stringify(user)} }, window.location.origin);
          }
          window.close();
        </script>
      `);
    } catch (error) {
      console.error('Google OAuth error:', error);
      res.send(`
        <script>
          window.opener.postMessage({ type: 'GOOGLE_AUTH_ERROR', error: 'Authentication failed' }, window.location.origin);
          window.close();
        </script>
      `);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
