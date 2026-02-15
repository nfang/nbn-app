import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Phone, CheckCircle, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { trackVisitor } from '@/lib/api';
import { useEffect } from 'react';

const steps = [
  {
    num: '01',
    icon: Search,
    title: 'Search for a Service',
    desc: 'Tell us what you need — a haircut, a plumber, an electrician. Enter your postcode or allow location access to find services near you.',
    visual: 'Customer opens NearbyNow on their phone. Types "Plumber" in the search bar. Location auto-detected.',
  },
  {
    num: '02',
    icon: MapPin,
    title: 'See Who\'s Available',
    desc: 'Instantly see which professionals are available right now or today. Filter by distance, price, gender preference, and more.',
    visual: 'List of plumbers appears with green "Available Now" badges. Distance shown: 1.2km, 2.5km, 3.8km.',
  },
  {
    num: '03',
    icon: Phone,
    title: 'Connect Instantly',
    desc: 'Tap Call, WhatsApp, or Book to reach the business directly. No account creation needed. Just instant connection.',
    visual: 'Customer taps "Call Now" button. Phone rings. Plumber answers. Job booked in 30 seconds.',
  },
];

export default function AboutPage() {
  const navigate = useNavigate();
  useEffect(() => { trackVisitor('/about'); }, []);

  const fade = { hidden: { opacity: 0, y: 24 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.5 } }) };

  return (
    <div data-testid="about-page">
      {/* Hero */}
      <section className="py-16 md:py-28 bg-gradient-to-br from-orange-50 to-background">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <motion.h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            How Nearby<span className="text-primary">Now</span> Works
          </motion.h1>
          <motion.p className="text-base md:text-lg text-muted-foreground mt-4 max-w-2xl mx-auto" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            We connect you with local service professionals who are available right now. No apps to download, no accounts to create, no hassle.
          </motion.p>
        </div>
      </section>

      {/* Video Section Placeholder */}
      <section className="py-12 md:py-20" data-testid="video-section">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="relative aspect-video rounded-2xl bg-secondary overflow-hidden group cursor-pointer">
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-xl">
                <Play className="w-8 h-8 text-white ml-1" />
              </div>
              <h3 className="font-heading text-xl font-bold">Watch How It Works</h3>
              <p className="text-white/60 text-sm mt-1">1 minute explainer video</p>
            </div>
            <img src="https://images.unsplash.com/photo-1461938337379-4b537cd2db74?w=1200&h=600&fit=crop" alt="How It Works" className="w-full h-full object-cover opacity-30" />
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3">Video placeholder — actual explainer video coming soon</p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-12 md:py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="space-y-16">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                className={`flex flex-col md:flex-row gap-8 items-center ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={0}
                variants={fade}
              >
                <div className="flex-1">
                  <span className="font-heading text-5xl font-extrabold text-primary/10">{step.num}</span>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                      <step.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-heading text-2xl font-bold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground mt-3 leading-relaxed">{step.desc}</p>
                </div>
                <Card className="flex-1 rounded-2xl bg-muted/30 border-border/30">
                  <CardContent className="p-6">
                    <p className="text-sm text-muted-foreground italic">{step.visual}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Businesses */}
      <section className="py-12 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <h2 className="font-heading text-2xl md:text-3xl font-bold">For Service Professionals</h2>
          <p className="text-muted-foreground mt-2 max-w-xl mx-auto">Join NearbyNow and let customers find you when they need you most</p>
          <div className="grid sm:grid-cols-3 gap-6 mt-10">
            {[
              { title: 'List Your Business', desc: 'Simple sign-up in under 5 minutes. Add your services, prices, and operating hours.' },
              { title: 'Toggle Availability', desc: 'One tap to set your status. Available Now, Available Today, or Not Available.' },
              { title: 'Receive Leads', desc: 'Customers call, WhatsApp, or book directly. Track all leads from your dashboard.' },
            ].map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className="rounded-2xl h-full p-6">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm mb-3">{i + 1}</div>
                  <h4 className="font-heading font-bold">{item.title}</h4>
                  <p className="text-sm text-muted-foreground mt-2">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
          <Button size="lg" className="rounded-full mt-10 px-8 font-bold" onClick={() => navigate('/onboard')} data-testid="about-cta-btn">
            Get Started Free <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  );
}
