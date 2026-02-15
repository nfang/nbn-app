import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle, Building2, Wrench, Phone, MapPin, Clock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import API from '@/lib/api';

const CATEGORIES = [
  { value: 'salon', label: 'Salon / Hair' },
  { value: 'barber', label: 'Barber' },
  { value: 'plumber', label: 'Plumber' },
  { value: 'electrician', label: 'Electrician' },
  { value: 'locksmith', label: 'Locksmith' },
  { value: 'handyman', label: 'Handyman' },
  { value: 'nails-beauty', label: 'Nails & Beauty' },
  { value: 'cleaning', label: 'Cleaning' },
];

const SERVICES_BY_CATEGORY = {
  salon: ['Haircut', 'Colour', 'Blow Dry', 'Hair Treatment', 'Balayage', 'Keratin Treatment', 'Extensions', 'Bridal Hair'],
  barber: ['Haircut', 'Beard Trim', 'Hot Towel Shave', 'Hair Styling', 'Buzz Cut', 'Fade'],
  plumber: ['Emergency Plumbing', 'Leak Repair', 'Blocked Drains', 'Hot Water Systems', 'Toilet Repair', 'Tap Replacement'],
  electrician: ['Power Points', 'Lighting', 'Safety Switches', 'Rewiring', 'Emergency Electrical', 'Fan Installation'],
  locksmith: ['Emergency Lockout', 'Lock Replacement', 'Key Cutting', 'Security Audit', 'Safe Opening'],
  handyman: ['Furniture Assembly', 'Painting', 'Shelving', 'Door Repair', 'General Repairs', 'Fence Repair'],
  'nails-beauty': ['Manicure', 'Pedicure', 'Gel Nails', 'Acrylic Nails', 'Nail Art', 'Waxing', 'Eyelash Extensions'],
  cleaning: ['House Cleaning', 'End of Lease', 'Deep Cleaning', 'Carpet Cleaning', 'Window Cleaning'],
};

const STEPS = [
  { icon: Building2, title: 'Business Info' },
  { icon: Wrench, title: 'Services' },
  { icon: Phone, title: 'Contact' },
  { icon: MapPin, title: 'Location' },
  { icon: Shield, title: 'Review' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    business_name: '', abn: '', category: '', description: '',
    services: [], pricing: {},
    phone: '', whatsapp: '', email: '', booking_link: '',
    address: '', latitude: -37.8136, longitude: 145.2283,
    staff_count: 1, operating_hours: {},
    gender_services: 'all', parking_available: false,
    certificates: [], image_url: '',
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const toggleService = (s) => {
    setForm(f => ({
      ...f,
      services: f.services.includes(s) ? f.services.filter(x => x !== s) : [...f.services, s]
    }));
  };
  const setPrice = (service, price) => {
    setForm(f => ({ ...f, pricing: { ...f.pricing, [service]: { price: Number(price) } } }));
  };

  const canNext = () => {
    if (step === 0) return form.business_name && form.category && form.email;
    if (step === 1) return form.services.length > 0;
    if (step === 2) return form.phone || form.email;
    return true;
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const { data } = await API.post('/businesses', form);
      toast.success('Business registered! Check your email to sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    }
    setSubmitting(false);
  };

  const availableServices = SERVICES_BY_CATEGORY[form.category] || [];

  return (
    <div className="min-h-screen py-8 md:py-12" data-testid="onboarding-page">
      <div className="container mx-auto px-4 md:px-6 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold">List Your Business</h1>
          <p className="text-muted-foreground mt-2">Join NearbyNow in just a few steps</p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= step ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={`w-8 h-0.5 ${i < step ? 'bg-primary' : 'bg-muted'}`} />}
            </div>
          ))}
        </div>
        <p className="text-center text-sm font-medium text-muted-foreground mb-6">Step {step + 1}: {STEPS[step].title}</p>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <Card className="rounded-2xl shadow-lg">
            <CardContent className="p-6 md:p-8">
              {/* Step 0: Business Info */}
              {step === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Business Name *</label>
                    <Input value={form.business_name} onChange={e => set('business_name', e.target.value)} placeholder="e.g. Style Studio Hair" className="rounded-xl h-12" data-testid="onboard-name" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">ABN (optional)</label>
                    <Input value={form.abn} onChange={e => set('abn', e.target.value)} placeholder="Australian Business Number" className="rounded-xl h-12" data-testid="onboard-abn" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Category *</label>
                    <Select value={form.category} onValueChange={v => { set('category', v); set('services', []); }}>
                      <SelectTrigger className="rounded-xl h-12" data-testid="onboard-category"><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Business Email *</label>
                    <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@business.com" className="rounded-xl h-12" data-testid="onboard-email" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Description</label>
                    <Textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Tell customers about your business..." className="rounded-xl" rows={3} data-testid="onboard-description" />
                  </div>
                </div>
              )}

              {/* Step 1: Services */}
              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">Select the services you offer and set pricing</p>
                  {availableServices.length > 0 ? (
                    <div className="space-y-3">
                      {availableServices.map(s => (
                        <div key={s} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-muted/50 transition-colors">
                          <Checkbox checked={form.services.includes(s)} onCheckedChange={() => toggleService(s)} data-testid={`service-${s.toLowerCase().replace(/\s/g, '-')}`} />
                          <span className="flex-1 text-sm font-medium">{s}</span>
                          {form.services.includes(s) && (
                            <div className="flex items-center gap-1">
                              <span className="text-sm text-muted-foreground">$</span>
                              <Input type="number" value={form.pricing[s]?.price || ''} onChange={e => setPrice(s, e.target.value)} placeholder="Price" className="w-20 h-8 rounded-lg text-sm" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Please select a category first</p>
                  )}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Gender Services</label>
                    <Select value={form.gender_services} onValueChange={v => set('gender_services', v)}>
                      <SelectTrigger className="rounded-xl h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Genders</SelectItem>
                        <SelectItem value="male">Male Only</SelectItem>
                        <SelectItem value="female">Female Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 2: Contact */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Phone Number *</label>
                    <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+61 4xx xxx xxx" className="rounded-xl h-12" data-testid="onboard-phone" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">WhatsApp Number</label>
                    <Input value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} placeholder="Same as phone or different" className="rounded-xl h-12" data-testid="onboard-whatsapp" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Booking Link (optional)</label>
                    <Input value={form.booking_link} onChange={e => set('booking_link', e.target.value)} placeholder="https://booking.example.com" className="rounded-xl h-12" data-testid="onboard-booking-link" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Staff Count</label>
                    <Input type="number" value={form.staff_count} onChange={e => set('staff_count', Number(e.target.value))} min={1} className="rounded-xl h-12 w-24" />
                  </div>
                </div>
              )}

              {/* Step 3: Location */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Business Address *</label>
                    <Input value={form.address} onChange={e => set('address', e.target.value)} placeholder="42 Maroondah Hwy, Ringwood VIC 3134" className="rounded-xl h-12" data-testid="onboard-address" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Latitude</label>
                      <Input type="number" step="any" value={form.latitude} onChange={e => set('latitude', Number(e.target.value))} className="rounded-xl h-12" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Longitude</label>
                      <Input type="number" step="any" value={form.longitude} onChange={e => set('longitude', Number(e.target.value))} className="rounded-xl h-12" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Tip: Find your coordinates from Google Maps (right-click on your location).</p>
                  <div className="flex items-center gap-3 p-3 rounded-xl border">
                    <Checkbox checked={form.parking_available} onCheckedChange={v => set('parking_available', v)} data-testid="onboard-parking" />
                    <span className="text-sm font-medium">Parking available at business</span>
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {step === 4 && (
                <div className="space-y-4">
                  <h3 className="font-heading font-bold text-lg">Review Your Details</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Business Name</span><span className="font-medium">{form.business_name}</span></div>
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Category</span><span className="font-medium capitalize">{form.category}</span></div>
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Email</span><span className="font-medium">{form.email}</span></div>
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Phone</span><span className="font-medium">{form.phone}</span></div>
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Services</span><span className="font-medium">{form.services.length} selected</span></div>
                    <div className="flex justify-between p-3 bg-muted/50 rounded-xl"><span className="text-muted-foreground">Address</span><span className="font-medium">{form.address || 'Not set'}</span></div>
                  </div>
                  <div className="bg-accent/50 p-4 rounded-xl text-sm">
                    <p className="font-medium text-accent-foreground">What happens next?</p>
                    <ul className="list-disc list-inside mt-2 text-muted-foreground space-y-1">
                      <li>Your business will be listed on NearbyNow</li>
                      <li>You'll receive a magic link to sign in and manage your listing</li>
                      <li>Set your availability to start receiving leads</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                {step > 0 ? (
                  <Button variant="outline" className="rounded-full" onClick={() => setStep(s => s - 1)} data-testid="onboard-back-btn">
                    <ArrowLeft className="w-4 h-4 mr-1" />Back
                  </Button>
                ) : <div />}
                {step < 4 ? (
                  <Button className="rounded-full" onClick={() => setStep(s => s + 1)} disabled={!canNext()} data-testid="onboard-next-btn">
                    Next <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button className="rounded-full bg-primary text-white font-bold" onClick={submit} disabled={submitting} data-testid="onboard-submit-btn">
                    {submitting ? 'Registering...' : 'Register Business'} <CheckCircle className="w-4 h-4 ml-1" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
