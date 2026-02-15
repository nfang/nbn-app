import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X, MapPin, Search, LogOut, LayoutDashboard, UserPlus, ShieldCheck } from 'lucide-react';

const LOGO_URL = "https://customer-assets.emergentagent.com/job_nearby-now-2/artifacts/0y8lrt53_NearByNow%20Weblogo.png";

const navLinks = [
  { href: '/search', label: 'Find Services', icon: Search },
  { href: '/about', label: 'How It Works' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const { token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-white/80 backdrop-blur-xl" data-testid="main-header">
      <div className="container mx-auto px-4 md:px-6 flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
          <img src={LOGO_URL} alt="NearbyNow" className="h-9 w-auto" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" data-testid="desktop-nav">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-foreground/70 hover:text-foreground hover:bg-muted'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {token && role === 'business' && (
            <Button variant="ghost" size="sm" className="rounded-full" onClick={() => navigate('/dashboard')} data-testid="dashboard-btn">
              <LayoutDashboard className="w-4 h-4 mr-2" />Dashboard
            </Button>
          )}
          {token && role === 'admin' && (
            <Button variant="ghost" size="sm" className="rounded-full" onClick={() => navigate('/admin')} data-testid="admin-btn">
              <ShieldCheck className="w-4 h-4 mr-2" />Admin
            </Button>
          )}
          {token ? (
            <Button variant="outline" size="sm" className="rounded-full" onClick={logout} data-testid="logout-btn">
              <LogOut className="w-4 h-4 mr-2" />Sign Out
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="rounded-full" onClick={() => navigate('/onboard')} data-testid="join-btn">
                <UserPlus className="w-4 h-4 mr-2" />List Your Business
              </Button>
              <Button size="sm" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => navigate('/login')} data-testid="login-btn">
                Partner Login
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" data-testid="mobile-menu-btn">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 bg-white" data-testid="mobile-menu">
            <nav className="flex flex-col gap-2 mt-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setOpen(false)}
                  className={`px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive(link.href) ? 'bg-accent text-accent-foreground' : 'hover:bg-muted'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t my-4" />
              {token && role === 'business' && (
                <Link to="/dashboard" onClick={() => setOpen(false)} className="px-4 py-3 rounded-xl hover:bg-muted font-medium flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />Dashboard
                </Link>
              )}
              {token && role === 'admin' && (
                <Link to="/admin" onClick={() => setOpen(false)} className="px-4 py-3 rounded-xl hover:bg-muted font-medium flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />Admin
                </Link>
              )}
              {!token && (
                <>
                  <Link to="/onboard" onClick={() => setOpen(false)} className="px-4 py-3 rounded-xl hover:bg-muted font-medium flex items-center gap-2">
                    <UserPlus className="w-4 h-4" />List Your Business
                  </Link>
                  <Link to="/login" onClick={() => setOpen(false)} className="px-4 py-3 rounded-xl bg-primary text-white font-medium text-center mt-2">
                    Partner Login
                  </Link>
                </>
              )}
              {token && (
                <button onClick={() => { logout(); setOpen(false); }} className="px-4 py-3 rounded-xl hover:bg-muted font-medium flex items-center gap-2 text-destructive">
                  <LogOut className="w-4 h-4" />Sign Out
                </button>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-secondary text-secondary-foreground" data-testid="main-footer">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <img src={LOGO_URL} alt="NearbyNow" className="h-10 mb-4 brightness-0 invert" />
            <p className="text-sm text-white/60 leading-relaxed">
              Find available local services near you — right now. Serving Maroondah Council, Melbourne.
            </p>
            <div className="flex items-center gap-1.5 mt-3 text-sm text-white/50">
              <MapPin className="w-3.5 h-3.5" />
              <span>Melbourne, Australia</span>
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4 text-white/80">Discover</h4>
            <div className="flex flex-col gap-2.5">
              <Link to="/search" className="text-sm text-white/60 hover:text-white transition-colors">Find Services</Link>
              <Link to="/about" className="text-sm text-white/60 hover:text-white transition-colors">How It Works</Link>
              <Link to="/faq" className="text-sm text-white/60 hover:text-white transition-colors">FAQ</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4 text-white/80">For Business</h4>
            <div className="flex flex-col gap-2.5">
              <Link to="/onboard" className="text-sm text-white/60 hover:text-white transition-colors">List Your Business</Link>
              <Link to="/login" className="text-sm text-white/60 hover:text-white transition-colors">Partner Login</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-4 text-white/80">Legal</h4>
            <div className="flex flex-col gap-2.5">
              <Link to="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="text-sm text-white/60 hover:text-white transition-colors">Terms & Conditions</Link>
              <Link to="/contact" className="text-sm text-white/60 hover:text-white transition-colors">Contact Us</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-10 pt-6 text-center text-xs text-white/40">
          &copy; {new Date().getFullYear()} NearbyNow. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
