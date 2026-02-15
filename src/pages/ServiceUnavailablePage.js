import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Bell, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import API from '@/lib/api';

export default function ServiceUnavailablePage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !postcode) return;
    setSubmitting(true);
    try {
      await API.post('/waitlist', { email, postcode });
      setSubmitted(true);
      toast.success("You're on the waitlist!");
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4" data-testid="service-unavailable-page">
      <motion.div className="max-w-md w-full text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-20 h-20 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold">We're Not in Your Area Yet</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">
          We're currently serving the Maroondah Council area in Melbourne. But we're expanding! Leave your details and we'll let you know when we arrive in your postcode.
        </p>

        {!submitted ? (
          <Card className="rounded-2xl mt-8">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" className="rounded-xl h-12" required data-testid="waitlist-email" />
                <Input value={postcode} onChange={e => setPostcode(e.target.value)} placeholder="Your postcode" className="rounded-xl h-12" required data-testid="waitlist-postcode" />
                <Button type="submit" className="w-full rounded-full h-12 font-bold" disabled={submitting} data-testid="waitlist-submit-btn">
                  <Bell className="w-4 h-4 mr-2" />{submitting ? 'Joining...' : 'Notify Me'}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-2xl mt-8 bg-accent/30">
            <CardContent className="p-6 text-center">
              <Bell className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-heading font-bold">You're on the list!</h3>
              <p className="text-sm text-muted-foreground mt-2">We'll email you at <strong>{email}</strong> when NearbyNow is available in postcode <strong>{postcode}</strong>.</p>
            </CardContent>
          </Card>
        )}

        <Button variant="ghost" className="rounded-full mt-6" onClick={() => navigate('/')} data-testid="go-home-btn">
          <ArrowLeft className="w-4 h-4 mr-1" />Back to Home
        </Button>
      </motion.div>
    </div>
  );
}
