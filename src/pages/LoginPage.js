import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import API from '@/lib/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, startMagicLink } = useAuth();
  const [magicEmail, setMagicEmail] = useState('');
  const [pinEmail, setPinEmail] = useState('');
  const [pin, setPin] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  const sendMagicLink = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await startMagicLink(magicEmail);
      setMagicSent(true);
      toast.success('Continue in Auth0 to receive your magic link email.');
    } catch (err) {
      toast.error(err?.message || 'Failed to start magic-link login');
    }
    setLoading(false);
  };

  const loginWithPin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/pin-login', { email: pinEmail, pin });
      login(data.token, data.business, 'business');
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  const loginAdmin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/admin/login', { email: adminEmail, pin: adminPin });
      login(data.token, null, 'admin');
      toast.success('Admin login successful');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4" data-testid="login-page">
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-extrabold">Welcome Back</h1>
          <p className="text-muted-foreground mt-2">Sign in to manage your business</p>
        </div>

        <Card className="rounded-2xl shadow-lg border-border/40">
          <CardContent className="p-6">
            <Tabs defaultValue="magic" className="w-full">
              <TabsList className="w-full rounded-xl mb-6 grid grid-cols-3">
                <TabsTrigger value="magic" className="rounded-lg text-xs sm:text-sm" data-testid="tab-magic">Magic Link</TabsTrigger>
                <TabsTrigger value="pin" className="rounded-lg text-xs sm:text-sm" data-testid="tab-pin">PIN Code</TabsTrigger>
                <TabsTrigger value="admin" className="rounded-lg text-xs sm:text-sm" data-testid="tab-admin">Admin</TabsTrigger>
              </TabsList>

              <TabsContent value="magic">
                {!magicSent ? (
                  <form onSubmit={sendMagicLink} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Business Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input type="email" value={magicEmail} onChange={e => setMagicEmail(e.target.value)} placeholder="your@business.com" className="pl-9 h-12 rounded-xl" required data-testid="magic-email-input" />
                      </div>
                    </div>
                    <Button type="submit" className="w-full rounded-full h-12 font-bold" disabled={loading} data-testid="send-magic-link-btn">
                      {loading ? 'Sending...' : 'Send Magic Link'} <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </form>
                ) : (
                  <div className="text-center py-6">
                    <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-heading font-bold text-lg">Check Your Email</h3>
                    <p className="text-muted-foreground text-sm mt-2">We've sent a magic link to <strong>{magicEmail}</strong>. Click it to sign in.</p>
                    <p className="text-xs text-muted-foreground mt-4">Link valid for 7 days. One-time use.</p>
                    <Button variant="ghost" className="mt-4 rounded-full" onClick={() => setMagicSent(false)} data-testid="resend-btn">Send Again</Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="pin">
                <form onSubmit={loginWithPin} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Business Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="email" value={pinEmail} onChange={e => setPinEmail(e.target.value)} placeholder="your@business.com" className="pl-9 h-12 rounded-xl" required data-testid="pin-email-input" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">PIN Code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="Enter your PIN" maxLength={6} className="pl-9 h-12 rounded-xl" required data-testid="pin-input" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full rounded-full h-12 font-bold" disabled={loading} data-testid="pin-login-btn">
                    {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="admin">
                <form onSubmit={loginAdmin} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Admin Email</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="admin@nearbynow.com.au" className="pl-9 h-12 rounded-xl" required data-testid="admin-email-input" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Admin PIN</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="password" value={adminPin} onChange={e => setAdminPin(e.target.value)} placeholder="Enter admin PIN" className="pl-9 h-12 rounded-xl" required data-testid="admin-pin-input" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full rounded-full h-12 font-bold" disabled={loading} data-testid="admin-login-btn">
                    {loading ? 'Signing in...' : 'Admin Login'} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <button onClick={() => navigate('/onboard')} className="text-primary font-semibold hover:underline" data-testid="goto-onboard">Register your business</button>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
