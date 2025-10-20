export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

function generateRandomState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function loginWithGoogle(): Promise<GoogleUser> {
  // Generate and store CSRF state token
  const state = generateRandomState();
  sessionStorage.setItem('google_oauth_state', state);
  
  // Open Google OAuth popup with state parameter
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  
  const popup = window.open(
    `/api/auth/google?state=${encodeURIComponent(state)}`,
    'Google Login',
    `width=${width},height=${height},left=${left},top=${top}`
  );

  return new Promise((resolve, reject) => {
    const checkClosed = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkClosed);
        sessionStorage.removeItem('google_oauth_state');
        reject(new Error('Login popup was closed'));
      }
    }, 1000);

    const messageHandler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
        clearInterval(checkClosed);
        popup?.close();
        sessionStorage.removeItem('google_oauth_state');
        window.removeEventListener('message', messageHandler);
        resolve(event.data.user);
      } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
        clearInterval(checkClosed);
        popup?.close();
        sessionStorage.removeItem('google_oauth_state');
        window.removeEventListener('message', messageHandler);
        reject(new Error(event.data.error));
      }
    };

    window.addEventListener('message', messageHandler);
  });
}
