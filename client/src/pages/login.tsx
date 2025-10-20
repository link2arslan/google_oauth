import { useState } from 'react';
import { signInWithGoogle, type GoogleAuthUser } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Login() {
  const [user, setUser] = useState<GoogleAuthUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const userObject = await signInWithGoogle();
      setUser(userObject);
      console.log('Authenticated user:', userObject);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in');
      console.error('Authentication error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Google Authentication</CardTitle>
          <CardDescription>
            Click the button below to sign in with Google
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            data-testid="button-google-login"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full"
            variant="outline"
          >
            {loading ? 'Signing in...' : 'Sign in with Google'}
          </Button>

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm" data-testid="text-error">
              {error}
            </div>
          )}

          {user && (
            <div className="space-y-2" data-testid="container-user-info">
              <h3 className="font-semibold">Authenticated User:</h3>
              <pre className="p-3 rounded-md bg-muted text-sm overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
