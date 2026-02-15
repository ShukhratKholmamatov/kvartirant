import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    api.get('/favorites')
      .then((res) => setFavorites(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (propertyId: string) => {
    setRemovingId(propertyId);
    try {
      await api.delete(`/favorites/${propertyId}`);
      setFavorites(favorites.filter((f: any) => {
        const id = f.property?.id || f.propertyId || f.id;
        return id !== propertyId;
      }));
    } catch {
      // ignore
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Favorites</h1>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Save properties you like to easily find them later."
          action={
            <Link
              to="/search"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
            >
              Browse Properties
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((item: any) => {
            const property = item.property || item;
            const propertyId = property.id;
            const photo = property.photos?.[0]?.url || '/placeholder-property.jpg';

            return (
              <div key={propertyId} className="bg-white rounded-xl border border-border overflow-hidden group relative">
                {/* Remove Button */}
                <button
                  onClick={() => handleRemove(propertyId)}
                  disabled={removingId === propertyId}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 hover:bg-red-50 transition-colors"
                  title="Remove from favorites"
                >
                  <Trash2 className={`h-4 w-4 ${removingId === propertyId ? 'text-gray-300' : 'text-red-500'}`} />
                </button>

                <Link to={`/property/${property.slug}`}>
                  {/* Image */}
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={photo}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 mr-1" />
                        {property.city}
                      </div>
                      {property.averageRating > 0 && (
                        <div className="flex items-center text-sm">
                          <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 mr-1" />
                          <span className="font-medium">{property.averageRating?.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    <h3 className="font-semibold text-sm mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                      {property.title}
                    </h3>

                    <div className="flex items-center text-xs text-muted-foreground mb-2">
                      <span>{property.rooms} rooms</span>
                      <span className="mx-1.5">&middot;</span>
                      <span>{property.maxGuests} guests</span>
                    </div>

                    <div>
                      <span className="text-base font-bold text-primary">
                        {formatPrice(property.pricePerNight)}
                      </span>
                      <span className="text-xs text-muted-foreground"> / night</span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
