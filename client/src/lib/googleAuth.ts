export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

export async function loginWithGoogle(): Promise<GoogleUser> {
  // Open Google OAuth popup
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  
  const popup = window.open(
    '/api/auth/google',
    'Google Login',
    `width=${width},height=${height},left=${left},top=${top}`
  );

  return new Promise((resolve, reject) => {
    const checkClosed = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkClosed);
        reject(new Error('Login popup was closed'));
      }
    }, 1000);

    window.addEventListener('message', (event) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
        clearInterval(checkClosed);
        popup?.close();
        resolve(event.data.user);
      } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
        clearInterval(checkClosed);
        popup?.close();
        reject(new Error(event.data.error));
      }
    });
  });
}
