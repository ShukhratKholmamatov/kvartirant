import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Building, Users, Shield } from 'lucide-react';
import api from '@/lib/api';
import PropertyCard from '@/components/property/PropertyCard';

export default function HomePage() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [cities, setCities] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    api.get('/properties/cities').then(res => setCities(res.data.data || [])).catch(() => {});
    api.get('/properties/featured').then(res => setFeatured(res.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search${city ? `?city=${city}` : ''}`);
  };

  const popularCities = cities.filter((c: any) => c.isPopular);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-white to-accent/5 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
            Find Your Perfect Stay in{' '}
            <span className="text-primary">Uzbekistan</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Book apartments, houses, and studios for daily, weekly, or monthly stays across Uzbekistan's most beautiful cities.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto bg-white rounded-xl p-3 shadow-lg border border-border">
            <div className="flex-1 flex items-center px-3">
              <MapPin className="h-5 w-5 text-muted-foreground mr-2" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full py-2 text-sm bg-transparent outline-none"
              >
                <option value="">All Cities</option>
                {cities.map((c: any) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Popular Cities */}
      {popularCities.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Popular Cities</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {popularCities.map((c: any) => (
              <Link
                key={c.id}
                to={`/search?city=${c.name}`}
                className="group relative rounded-xl overflow-hidden aspect-[3/2] bg-gradient-to-br from-primary/20 to-primary/5 border border-border hover:shadow-lg transition-shadow"
              >
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  <h3 className="text-lg font-bold text-foreground">{c.name}</h3>
                  <p className="text-sm text-muted-foreground">{c.propertyCount || 0} properties</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Properties */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16 bg-gray-50">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured Properties</h2>
            <Link to="/search" className="text-primary hover:underline text-sm font-medium">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((property: any) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-12">Why Choose Kvartirant?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Verified Properties</h3>
            <p className="text-muted-foreground text-sm">Every listing is reviewed and approved by our team</p>
          </div>
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Secure Booking</h3>
            <p className="text-muted-foreground text-sm">Book with confidence — your data is safe with us</p>
          </div>
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Trusted Community</h3>
            <p className="text-muted-foreground text-sm">Read real reviews from verified guests</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Own a property? Start earning today!</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            List your apartment, house, or studio on Kvartirant and reach thousands of travelers visiting Uzbekistan.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-3 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
          >
            Become a Landlord
          </Link>
        </div>
      </section>
    </div>
  );
}
