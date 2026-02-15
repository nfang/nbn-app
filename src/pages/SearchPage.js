import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Clock, Filter, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import API, { trackVisitor } from '@/lib/api';

function AvailabilityBadge({ status }) {
  if (status === 'available_now') return <Badge className="status-available-now border text-xs font-semibold px-2 py-0.5 gap-1"><span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative rounded-full h-1.5 w-1.5 bg-emerald-500"></span></span>Available Now</Badge>;
  if (status === 'available_today') return <Badge className="status-available-today border text-xs font-semibold px-2 py-0.5 gap-1"><Clock className="w-3 h-3" />Today</Badge>;
  return <Badge variant="secondary" className="text-xs px-2 py-0.5">Unavailable</Badge>;
}

function ListingCard({ business }) {
  const navigate = useNavigate();
  const minPrice = business.pricing ? Math.min(...Object.values(business.pricing).map(p => p.price || 999)) : null;
  return (
    <Card className="group cursor-pointer card-hover border border-border/50 rounded-2xl overflow-hidden hover:border-primary/30" onClick={() => navigate(`/business/${business.id}`)} data-testid={`listing-${business.id}`}>
      <div className="flex flex-col sm:flex-row">
        <div className="relative sm:w-48 aspect-[4/3] sm:aspect-square overflow-hidden flex-shrink-0">
          <img src={business.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400'} alt={business.business_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute top-2 left-2"><AvailabilityBadge status={business.availability_status} /></div>
        </div>
        <CardContent className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-base group-hover:text-primary transition-colors">{business.business_name}</h3>
                <p className="text-sm text-muted-foreground capitalize">{business.category.replace('-', ' & ')}</p>
              </div>
              {minPrice && minPrice < 999 && <span className="text-sm font-bold whitespace-nowrap">From ${minPrice}</span>}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(business.services || []).slice(0, 4).map(s => <span key={s} className="text-xs bg-muted rounded-full px-2 py-0.5 text-muted-foreground">{s}</span>)}
            </div>
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            {business.distance !== null && business.distance !== undefined && (
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{business.distance} km</span>
            )}
            {business.gender_services !== 'all' && <span className="capitalize">{business.gender_services} services</span>}
            {business.parking_available && <span>Parking</span>}
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

function FilterPanel({ filters, setFilters, categories }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Category</label>
        <Select value={filters.category} onValueChange={v => setFilters(f => ({ ...f, category: v }))}>
          <SelectTrigger data-testid="filter-category"><SelectValue placeholder="All Categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(c => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Availability</label>
        <Select value={filters.availability} onValueChange={v => setFilters(f => ({ ...f, availability: v }))}>
          <SelectTrigger data-testid="filter-availability"><SelectValue placeholder="Any" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            <SelectItem value="available">Available Now or Today</SelectItem>
            <SelectItem value="available_now">Available Now</SelectItem>
            <SelectItem value="available_today">Available Today</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Distance: {filters.radius} km</label>
        <Slider value={[filters.radius]} onValueChange={v => setFilters(f => ({ ...f, radius: v[0] }))} min={1} max={50} step={1} data-testid="filter-distance" />
      </div>
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Gender Services</label>
        <Select value={filters.gender} onValueChange={v => setFilters(f => ({ ...f, gender: v }))}>
          <SelectTrigger data-testid="filter-gender"><SelectValue placeholder="All" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Sort By</label>
        <Select value={filters.sort} onValueChange={v => setFilters(f => ({ ...f, sort: v }))}>
          <SelectTrigger data-testid="filter-sort"><SelectValue placeholder="Distance" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="distance">Distance</SelectItem>
            <SelectItem value="price_low">Price: Low to High</SelectItem>
            <SelectItem value="price_high">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [businesses, setBusinesses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [availableCount, setAvailableCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [userLocation, setUserLocation] = useState(null);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    availability: searchParams.get('availability') || 'all',
    radius: 20,
    gender: 'all',
    sort: 'distance',
  });

  useEffect(() => {
    trackVisitor('/search');
    API.get('/businesses/categories').then(r => setCategories(r.data.categories)).catch(() => {});
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserLocation({ lat: -37.8136, lng: 145.2283 })
      );
    } else {
      setUserLocation({ lat: -37.8136, lng: 145.2283 });
    }
  }, []);

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category && filters.category !== 'all') params.set('category', filters.category);
      if (filters.availability && filters.availability !== 'all') params.set('availability', filters.availability);
      if (filters.gender && filters.gender !== 'all') params.set('gender', filters.gender);
      if (filters.sort) params.set('sort', filters.sort);
      if (filters.radius) params.set('radius', filters.radius);
      if (userLocation) { params.set('lat', userLocation.lat); params.set('lng', userLocation.lng); }
      if (searchQuery) params.set('search', searchQuery);
      const { data } = await API.get(`/businesses?${params.toString()}`);
      setBusinesses(data.businesses);
      setTotalCount(data.total);
      setAvailableCount(data.available_count);
    } catch (err) { console.error(err); }
    setLoading(false);
  }, [filters, searchQuery, userLocation]);

  useEffect(() => { if (userLocation) fetchBusinesses(); }, [fetchBusinesses, userLocation]);

  const handleSearch = (e) => { e.preventDefault(); fetchBusinesses(); };

  return (
    <div className="min-h-screen" data-testid="search-page">
      {/* Search Header */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 md:px-6 py-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search services..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 h-10 rounded-full" data-testid="search-input" />
            </div>
            <Button type="submit" className="rounded-full h-10" data-testid="search-btn">Search</Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-full h-10 md:hidden" data-testid="filter-toggle-btn">
                  <SlidersHorizontal className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-white">
                <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                <div className="mt-6"><FilterPanel filters={filters} setFilters={setFilters} categories={categories} /></div>
              </SheetContent>
            </Sheet>
          </form>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span><strong className="text-foreground">{totalCount}</strong> results</span>
            <span className="text-border">|</span>
            <span className="flex items-center gap-1">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative rounded-full h-2 w-2 bg-emerald-500"></span></span>
              <strong className="text-foreground">{availableCount}</strong> available
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-6">
        <div className="flex gap-8">
          {/* Desktop Filters */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="sticky top-40 bg-white border rounded-2xl p-5">
              <h3 className="font-heading font-bold text-base mb-4 flex items-center gap-2"><Filter className="w-4 h-4" />Filters</h3>
              <FilterPanel filters={filters} setFilters={setFilters} categories={categories} />
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1">
            {loading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl" />)}
              </div>
            ) : businesses.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4"><Search className="w-7 h-7 text-muted-foreground" /></div>
                <h3 className="font-heading font-bold text-lg">No services found</h3>
                <p className="text-muted-foreground mt-2 text-sm">Try adjusting your filters or search in a wider area</p>
                <Button variant="outline" className="rounded-full mt-4" onClick={() => navigate('/not-available')} data-testid="not-available-btn">
                  Not in your area? Let us know
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {businesses.map((b, i) => (
                  <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                    <ListingCard business={b} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
