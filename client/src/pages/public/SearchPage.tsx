import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import PropertyCard from '@/components/property/PropertyCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { PROPERTY_TYPES, SORT_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state from URL params
  const city = searchParams.get('city') || '';
  const sort = searchParams.get('sort') || 'newest';
  const propertyType = searchParams.get('propertyType') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const guests = searchParams.get('guests') || '';
  const rooms = searchParams.get('rooms') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    api.get('/properties/cities').then(res => setCities(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (sort) params.set('sort', sort);
    if (propertyType) params.set('propertyType', propertyType);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (guests) params.set('guests', guests);
    if (rooms) params.set('rooms', rooms);
    params.set('page', String(page));
    params.set('limit', '20');

    api.get(`/properties?${params.toString()}`)
      .then(res => {
        setProperties(res.data.data || []);
        setTotal(res.data.pagination?.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [city, sort, propertyType, minPrice, maxPrice, guests, rooms, page]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const activeFilterCount = [city, propertyType, minPrice, maxPrice, guests, rooms].filter(Boolean).length;
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {city ? `Properties in ${city}` : 'All Properties'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{total} {total === 1 ? 'property' : 'properties'} found</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="px-4 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white font-medium"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-all lg:hidden',
              showFilters
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-input hover:bg-secondary'
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside className={`w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="bg-white rounded-2xl border border-border/60 p-6 sticky top-20 space-y-7 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Filters</h3>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-sm text-primary font-medium hover:underline">
                  Clear all
                </button>
              )}
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-semibold mb-2">City</label>
              <select
                value={city}
                onChange={(e) => updateFilter('city', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white"
              >
                <option value="">All Cities</option>
                {cities.map((c: any) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-sm font-semibold mb-2">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => updateFilter('propertyType', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white"
              >
                <option value="">All Types</option>
                {PROPERTY_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-semibold mb-2">Price Range (UZS/night)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  className="px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  className="px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            {/* Guests */}
            <div>
              <label className="block text-sm font-semibold mb-2">Guests</label>
              <input
                type="number"
                min="1"
                placeholder="Number of guests"
                value={guests}
                onChange={(e) => updateFilter('guests', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Rooms */}
            <div>
              <label className="block text-sm font-semibold mb-2">Min Rooms</label>
              <input
                type="number"
                min="1"
                placeholder="Rooms"
                value={rooms}
                onChange={(e) => updateFilter('rooms', e.target.value)}
                className="w-full px-3.5 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner />
          ) : properties.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No properties found"
              description="Try adjusting your filters or search in a different city"
              action={
                <button onClick={clearFilters} className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center mt-10 gap-1.5">
                  <button
                    onClick={() => page > 1 && updateFilter('page', String(page - 1))}
                    disabled={page <= 1}
                    className="p-2 rounded-xl border border-border hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => updateFilter('page', String(p))}
                      className={cn(
                        'w-10 h-10 rounded-xl text-sm font-medium transition-all',
                        p === page
                          ? 'bg-primary text-white shadow-md shadow-primary/25'
                          : 'bg-white border border-border hover:bg-secondary'
                      )}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => page < totalPages && updateFilter('page', String(page + 1))}
                    disabled={page >= totalPages}
                    className="p-2 rounded-xl border border-border hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}