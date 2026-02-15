import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, MessageCircle, ExternalLink, ArrowLeft, Scissors, Car, CheckCircle, Calendar, DollarSign, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import API, { trackVisitor } from '@/lib/api';

function AvailabilityBadge({ status }) {
  if (status === 'available_now') return <Badge className="status-available-now border text-sm font-semibold px-3 py-1.5 gap-1.5"><span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span>Available Now</Badge>;
  if (status === 'available_today') return <Badge className="status-available-today border text-sm font-semibold px-3 py-1.5 gap-1.5"><Clock className="w-4 h-4" />Available Today</Badge>;
  return <Badge variant="secondary" className="text-sm px-3 py-1.5">Not Available</Badge>;
}

const DAY_NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

export default function BusinessDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trackVisitor(`/business/${id}`);
    API.get(`/businesses/${id}`).then(r => setBusiness(r.data)).catch(() => navigate('/search')).finally(() => setLoading(false));
  }, [id, navigate]);

  const trackLead = async (type) => {
    try {
      await API.post('/leads', { business_id: id, lead_type: type });
    } catch { /* silent */ }
  };

  const handleCall = () => {
    trackLead('call');
    window.open(`tel:${business.phone}`, '_self');
    toast.success('Connecting your call...');
  };

  const handleWhatsApp = () => {
    trackLead('whatsapp');
    const phone = business.whatsapp.replace(/\+/g, '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(`Hi! I found you on NearbyNow. Are you available?`)}`, '_blank');
  };

  const handleBooking = () => {
    trackLead('booking');
    window.open(business.booking_link, '_blank');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!business) return null;

  return (
    <div className="min-h-screen" data-testid="business-detail-page">
      {/* Header Image */}
      <div className="relative h-56 md:h-72 bg-muted overflow-hidden">
        <img src={business.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200'} alt={business.business_name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <Button variant="ghost" className="absolute top-4 left-4 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white" onClick={() => navigate(-1)} data-testid="back-btn">
          <ArrowLeft className="w-4 h-4 mr-1" />Back
        </Button>
      </div>

      <div className="container mx-auto px-4 md:px-6 -mt-16 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="rounded-2xl shadow-lg border-0">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <AvailabilityBadge status={business.availability_status} />
                  <h1 className="font-heading text-2xl md:text-3xl font-extrabold mt-3" data-testid="business-name">{business.business_name}</h1>
                  <p className="text-muted-foreground mt-1 capitalize text-base">{business.category.replace('-', ' & ')}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{business.address}</span>
                  </div>
                </div>
                {/* CTAs */}
                <div className="flex flex-col gap-2 md:min-w-[200px]">
                  {business.phone && (
                    <Button className="rounded-full bg-primary text-white font-bold h-12 shadow-lg hover:shadow-xl" onClick={handleCall} data-testid="call-btn">
                      <Phone className="w-4 h-4 mr-2" />Call Now
                    </Button>
                  )}
                  {business.whatsapp && (
                    <Button variant="outline" className="rounded-full font-semibold h-12 border-emerald-300 text-emerald-700 hover:bg-emerald-50" onClick={handleWhatsApp} data-testid="whatsapp-btn">
                      <MessageCircle className="w-4 h-4 mr-2" />WhatsApp
                    </Button>
                  )}
                  {business.booking_link && (
                    <Button variant="outline" className="rounded-full font-semibold h-12" onClick={handleBooking} data-testid="booking-btn">
                      <ExternalLink className="w-4 h-4 mr-2" />Book Online
                    </Button>
                  )}
                </div>
              </div>

              {business.description && (
                <p className="text-muted-foreground mt-6 leading-relaxed">{business.description}</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mt-6 pb-16">
          {/* Services & Pricing */}
          <Card className="md:col-span-2 rounded-2xl">
            <CardHeader><CardTitle className="font-heading flex items-center gap-2"><DollarSign className="w-5 h-5 text-primary" />Services & Pricing</CardTitle></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {(business.services || []).map(s => {
                  const price = business.pricing?.[s]?.price;
                  return (
                    <div key={s} className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border/30">
                      <span className="text-sm font-medium">{s}</span>
                      {price && <span className="text-sm font-bold text-primary">${price}</span>}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Info Sidebar */}
          <div className="space-y-6">
            {/* Operating Hours */}
            {business.operating_hours && Object.keys(business.operating_hours).length > 0 && (
              <Card className="rounded-2xl">
                <CardHeader className="pb-3"><CardTitle className="font-heading text-base flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Hours</CardTitle></CardHeader>
                <CardContent className="space-y-1.5">
                  {Object.entries(business.operating_hours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{DAY_NAMES[day] || day}</span>
                      <span className="font-medium">{hours.open} - {hours.close}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Details */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-3"><CardTitle className="font-heading text-base flex items-center gap-2"><Shield className="w-4 h-4 text-primary" />Details</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {business.gender_services && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Services for</span>
                    <span className="font-medium capitalize">{business.gender_services === 'all' ? 'Everyone' : business.gender_services}</span>
                  </div>
                )}
                {business.parking_available && (
                  <div className="flex items-center gap-2 text-sm">
                    <Car className="w-4 h-4 text-primary" />
                    <span>Parking available</span>
                  </div>
                )}
                {business.id_verified && (
                  <div className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle className="w-4 h-4" />
                    <span>ID Verified</span>
                  </div>
                )}
                {business.certificates?.length > 0 && (
                  <div>
                    <span className="text-sm text-muted-foreground block mb-1">Certificates</span>
                    <div className="flex flex-wrap gap-1">
                      {business.certificates.map(c => <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>)}
                    </div>
                  </div>
                )}
                <Separator />
                <div className="text-xs text-muted-foreground">
                  Subscription: <Badge variant={business.subscription_plan === 'pro' ? 'default' : 'secondary'} className="ml-1 text-xs">{business.subscription_plan === 'pro' ? 'Pro' : 'Free'}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
