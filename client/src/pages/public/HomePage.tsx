import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Building, Users, Shield, Star, ArrowRight, Sparkles, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import PropertyCard from '@/components/property/PropertyCard';

const cityGradients = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-rose-500 to-pink-500',
  'from-indigo-500 to-blue-500',
  'from-fuchsia-500 to-purple-500',
  'from-sky-500 to-blue-500',
];

export default function HomePage() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [cities, setCities] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    api.get('/properties/cities').then(res => setCities(res.data.data || [])).catch(() => {});
    api.get('/properties/featured').then(res => setFeatured(res.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    navigate(`/search${params.toString() ? `?${params}` : ''}`);
  };

  const popularCities = cities.filter((c: any) => c.isPopular);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-24 md:py-32 px-4 sm:px-6 lg:px-8">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-indigo-200 mb-6 border border-white/10">
            <Sparkles className="h-4 w-4" />
            <span>Discover your next home in Uzbekistan</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
            Find Your Perfect
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Stay in Uzbekistan
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Book apartments, houses, and studios for daily, weekly, or monthly stays across Uzbekistan's most beautiful cities.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl p-2 shadow-2xl shadow-black/20 flex flex-col md:flex-row">
              <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-border">
                <MapPin className="h-5 w-5 text-primary shrink-0 mr-3" />
                <div className="text-left flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Where</p>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-sm bg-transparent outline-none text-foreground font-medium"
                  >
                    <option value="">All Cities</option>
                    {cities.map((c: any) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-border">
                <div className="text-left flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Check in</p>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full text-sm bg-transparent outline-none text-foreground font-medium"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-border">
                <div className="text-left flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Check out</p>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full text-sm bg-transparent outline-none text-foreground font-medium"
                    min={checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-8 py-3 m-1 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
              >
                <Search className="h-5 w-5" />
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Quick stats */}
          <div className="flex items-center justify-center gap-8 mt-10 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span><strong className="text-white">{cities.reduce((acc, c) => acc + (c.propertyCount || 0), 0)}+</strong> Properties</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span><strong className="text-white">{cities.length}</strong> Cities</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              <span><strong className="text-white">4.8</strong> Avg. Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      {popularCities.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Explore Popular Cities</h2>
              <p className="text-muted-foreground">Find your ideal accommodation in Uzbekistan's top destinations</p>
            </div>
            <Link to="/search" className="hidden md:flex items-center gap-1 text-primary font-medium text-sm hover:gap-2 transition-all">
              View all cities <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {popularCities.map((c: any, i: number) => (
              <Link
                key={c.id}
                to={`/search?city=${c.name}`}
                className="group relative rounded-2xl overflow-hidden aspect-[3/2]"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${cityGradients[i % cityGradients.length]} opacity-90 group-hover:opacity-100 transition-opacity`} />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <h3 className="text-xl font-bold text-white drop-shadow-sm">{c.name}</h3>
                  <p className="text-sm text-white/80">{c.propertyCount || 0} properties</p>
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="h-4 w-4 text-white" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Properties */}
      {featured.length > 0 && (
        <section className="bg-slate-50/80 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold mb-2">Featured Properties</h2>
                <p className="text-muted-foreground">Hand-picked stays recommended by our team</p>
              </div>
              <Link to="/search" className="hidden md:flex items-center gap-1 text-primary font-medium text-sm hover:gap-2 transition-all">
                Browse all <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((property: any) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Why Choose Kvartirant?</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">We make finding and booking properties in Uzbekistan simple, safe, and enjoyable</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="group text-center p-8 rounded-2xl border border-border bg-white hover:shadow-xl hover:border-primary/20 transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
              <Building className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-bold text-lg mb-2">Verified Properties</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Every listing is carefully reviewed and approved by our team to ensure quality and accuracy
            </p>
          </div>

          <div className="group text-center p-8 rounded-2xl border border-border bg-white hover:shadow-xl hover:border-primary/20 transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
              <Shield className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Secure Booking</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Book with confidence knowing your personal data is protected and your stay is guaranteed
            </p>
          </div>

          <div className="group text-center p-8 rounded-2xl border border-border bg-white hover:shadow-xl hover:border-primary/20 transition-all duration-300">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
              <Users className="h-8 w-8 text-amber-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">Trusted Community</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Read honest reviews from verified guests and connect directly with property owners
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-gradient-to-r from-primary via-indigo-600 to-purple-600 py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Own a property? Start earning today!
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto text-lg">
            List your apartment, house, or studio on Kvartirant and reach thousands of travelers visiting Uzbekistan.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary font-bold rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            Become a Landlord
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
