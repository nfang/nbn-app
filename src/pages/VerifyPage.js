import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import API from '@/lib/api';

export default function VerifyPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [status, setStatus] = useState('verifying');
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    API.post('/auth/verify', { token })
      .then(({ data }) => {
        login(data.token, data.business, 'business');
        setStatus('success');
        setTimeout(() => navigate('/dashboard'), 1500);
      })
      .catch(() => setStatus('error'));
  }, [token, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background" data-testid="verify-page">
      <div className="text-center p-8">
        {status === 'verifying' && (
          <>
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
            <h2 className="font-heading text-xl font-bold mt-4">Verifying your link...</h2>
            <p className="text-muted-foreground mt-2">Please wait a moment</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="font-heading text-xl font-bold mt-4">You're signed in!</h2>
            <p className="text-muted-foreground mt-2">Redirecting to your dashboard...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="font-heading text-xl font-bold mt-4">Link Invalid or Expired</h2>
            <p className="text-muted-foreground mt-2">This link may have been used or expired.</p>
            <Button className="rounded-full mt-6" onClick={() => navigate('/login')} data-testid="goto-login-btn">Back to Login</Button>
          </>
        )}
      </div>
    </div>
  );
}
