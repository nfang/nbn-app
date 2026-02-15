import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Clock, Phone, Scissors, Wrench, Zap, Key, Hammer, SprayCan, Sparkles, ArrowRight, ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import API, { trackVisitor } from '@/lib/api';

const ICON_MAP = { Scissors, Wrench, Zap, Key, Hammer, SprayCan, Sparkles };

const categoryImages = {
  salon: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop",
  barber: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=300&fit=crop",
  plumber: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&h=300&fit=crop",
  electrician: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop",
  locksmith: "https://images.unsplash.com/photo-1578912084730-23a3182cdf27?w=400&h=300&fit=crop",
  handyman: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop",
  "nails-beauty": "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop",
  cleaning: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop",
};

function AvailabilityBadge({ status }) {
  if (status === 'available_now') return <Badge className="status-available-now border text-xs font-semibold px-2.5 py-1 gap-1"><span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>Available Now</Badge>;
  if (status === 'available_today') return <Badge className="status-available-today border text-xs font-semibold px-2.5 py-1 gap-1"><Clock className="w-3 h-3" />Available Today</Badge>;
  return null;
}

function BusinessCard({ business }) {
  const navigate = useNavigate();
  const minPrice = business.pricing ? Math.min(...Object.values(business.pricing).map(p => p.price || 999)) : null;

  return (
    <Card
      className="group cursor-pointer card-hover border border-border/50 rounded-2xl overflow-hidden hover:border-primary/30"
      onClick={() => navigate(`/business/${business.id}`)}
      data-testid={`business-card-${business.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={business.image_url || categoryImages[business.category] || categoryImages.salon} alt={business.business_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3">
          <AvailabilityBadge status={business.availability_status} />
        </div>
        {business.distance !== null && business.distance !== undefined && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs font-medium flex items-center gap-1">
            <MapPin className="w-3 h-3 text-primary" />{business.distance} km
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading font-bold text-base text-foreground group-hover:text-primary transition-colors">{business.business_name}</h3>
            <p className="text-sm text-muted-foreground capitalize mt-0.5">{business.category.replace('-', ' & ')}</p>
          </div>
          {minPrice && minPrice < 999 && (
            <span className="text-sm font-semibold text-foreground whitespace-nowrap">From ${minPrice}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {(business.services || []).slice(0, 3).map(s => (
            <span key={s} className="text-xs bg-muted rounded-full px-2 py-0.5 text-muted-foreground">{s}</span>
          ))}
          {(business.services || []).length > 3 && (
            <span className="text-xs text-muted-foreground">+{business.services.length - 3}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [availableCount, setAvailableCount] = useState(0);

  useEffect(() => {
    trackVisitor('/');
    API.get('/businesses/categories').then(r => setCategories(r.data.categories)).catch(() => {});
    API.get('/businesses?availability=available').then(r => {
      setBusinesses(r.data.businesses);
      setAvailableCount(r.data.available_count);
    }).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }) };

  return (
    <div data-testid="home-page">
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 py-16 md:py-28 lg:py-36">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 bg-white/80 border rounded-full px-4 py-1.5 mb-6 text-sm font-medium">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-foreground">Serving Maroondah Council, Melbourne</span>
              </div>
            </motion.div>
            <motion.h1
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            >
              Find Available Services
              <br />
              <span className="text-primary">Near You — Right Now</span>
            </motion.h1>
            <motion.p
              className="text-base md:text-lg text-muted-foreground mt-5 max-w-xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            >
              Instantly connect with local salons, barbers, plumbers, electricians and more — all showing real-time availability. No account needed.
            </motion.p>

            {/* Search Bar */}
            <motion.form
              onSubmit={handleSearch}
              className="mt-8 flex gap-2 max-w-lg"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
                <Input
                  placeholder="Search services, salons, plumbers..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 rounded-full border-border/60 bg-white shadow-sm text-base"
                  data-testid="hero-search-input"
                />
              </div>
              <Button type="submit" className="rounded-full h-12 px-6 bg-primary text-white font-bold shadow-lg hover:shadow-xl hover:bg-primary/90" data-testid="hero-search-btn">
                Search
              </Button>
            </motion.form>

            {availableCount > 0 && (
              <motion.div
                className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span><strong className="text-foreground">{availableCount}</strong> services available right now</span>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 md:py-24" data-testid="categories-section">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-center">
              Browse by Category
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-muted-foreground text-center mt-2 text-base">
              Find exactly what you need
            </motion.p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-10">
            {categories.map((cat, i) => {
              const Icon = ICON_MAP[cat.icon] || Wrench;
              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card
                    className="group cursor-pointer card-hover rounded-2xl overflow-hidden border border-border/40"
                    onClick={() => navigate(`/search?category=${cat.slug}`)}
                    data-testid={`category-${cat.slug}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img src={categoryImages[cat.slug] || categoryImages.salon} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-3 left-3 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-heading font-bold text-white text-sm">{cat.name}</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Available Now */}
      {businesses.length > 0 && (
        <section className="py-12 md:py-24 bg-muted/30" data-testid="available-section">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">Available Right Now</h2>
                <p className="text-muted-foreground mt-1 text-base">{availableCount} services ready to help</p>
              </div>
              <Button variant="ghost" className="rounded-full hidden sm:flex items-center gap-1" onClick={() => navigate('/search?availability=available')} data-testid="view-all-btn">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {businesses.slice(0, 8).map((b, i) => (
                <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <BusinessCard business={b} />
                </motion.div>
              ))}
            </div>
            <div className="sm:hidden mt-6 text-center">
              <Button variant="outline" className="rounded-full" onClick={() => navigate('/search?availability=available')}>
                View All Services <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="py-12 md:py-24" data-testid="how-it-works-section">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-center">How It Works</h2>
          <p className="text-muted-foreground text-center mt-2 text-base">Three simple steps to get help right now</p>
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {[
              { num: "1", title: "Search", desc: "Enter your location and the service you need. Browse available professionals near you.", icon: Search },
              { num: "2", title: "Find", desc: "See who's available right now with real-time status. Filter by distance, price, and service.", icon: MapPin },
              { num: "3", title: "Connect", desc: "Call, WhatsApp, or book directly. No account needed — just instant connection.", icon: Phone },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                className="relative text-center p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-5">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>
                <span className="font-heading text-4xl font-extrabold text-primary/15 absolute top-2 left-1/2 -translate-x-1/2">{step.num}</span>
                <h3 className="font-heading text-xl font-bold mt-1">{step.title}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA for Business Owners */}
      <section className="py-12 md:py-24 bg-secondary text-secondary-foreground" data-testid="cta-section">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-heading text-2xl md:text-4xl font-bold tracking-tight">Are You a Service Professional?</h2>
            <p className="text-white/70 mt-3 max-w-xl mx-auto text-base">
              Join NearbyNow and reach customers looking for your services right now. It takes less than 5 minutes to get listed.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <Button
                size="lg"
                className="rounded-full bg-primary text-white font-bold px-8 shadow-lg hover:shadow-xl"
                onClick={() => navigate('/onboard')}
                data-testid="cta-list-business-btn"
              >
                List Your Business Free <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="rounded-full border-white/30 text-white hover:bg-white/10 font-semibold px-8"
                onClick={() => navigate('/about')}
              >
                Learn More
              </Button>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-white/50">
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4" />Free to join</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4" />Takes 5 minutes</span>
              <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4" />Get leads instantly</span>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
