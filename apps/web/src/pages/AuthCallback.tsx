import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const code = searchParams.get('code');

    if (code) {
      // TODO: Exchange code for user session
      // For now, just redirect to home
      navigate('/');
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Authenticating...</h1>
        <p className="mt-2 text-sm text-gray-600">Please wait while we log you in.</p>
      </div>
    </div>
  );
}
