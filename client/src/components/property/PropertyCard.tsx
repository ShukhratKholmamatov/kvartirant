import { Link } from 'react-router-dom';
import { MapPin, Star, Heart, Users, BedDouble } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import api from '@/lib/api';

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    slug: string;
    city: string;
    pricePerNight: number;
    averageRating: number;
    totalReviews: number;
    propertyType: string;
    rooms: number;
    maxGuests: number;
    photos: { url: string }[];
    landlord: {
      firstName: string;
      lastName: string;
      verifiedBadge?: boolean;
    };
  };
  isFavorited?: boolean;
}

export default function PropertyCard({ property, isFavorited: initialFavorited }: PropertyCardProps) {
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(initialFavorited || false);

  const primaryPhoto = property.photos?.[0]?.url || '/placeholder-property.jpg';

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;

    try {
      await api.post(`/favorites/${property.id}`);
      setIsFavorited(!isFavorited);
    } catch {
      // ignore
    }
  };

  return (
    <Link to={`/property/${property.slug}`} className="group block">
      <div className="bg-white rounded-2xl border border-border/60 overflow-hidden hover:shadow-xl hover:border-border transition-all duration-300 hover:-translate-y-1">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={primaryPhoto}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {isAuthenticated && (
            <button
              onClick={handleFavorite}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-all shadow-sm hover:shadow-md hover:scale-110"
            >
              <Heart
                className={`h-4 w-4 transition-colors ${isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
              />
            </button>
          )}

          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <span className="bg-white/95 backdrop-blur-sm text-xs font-semibold px-2.5 py-1 rounded-lg shadow-sm">
              {property.propertyType}
            </span>
            {property.averageRating > 0 && (
              <span className="bg-white/95 backdrop-blur-sm text-xs font-semibold px-2.5 py-1 rounded-lg shadow-sm flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                {property.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center text-xs text-muted-foreground mb-1.5">
            <MapPin className="h-3 w-3 mr-1.5 shrink-0" />
            <span>{property.city}</span>
          </div>

          <h3 className="font-semibold text-foreground mb-3 line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>

          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5" />
              {property.rooms} {property.rooms === 1 ? 'room' : 'rooms'}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {property.maxGuests} guests
            </span>
          </div>

          <div className="flex items-center justify-between pt-3.5 border-t border-border/60">
            <div>
              <span className="text-lg font-bold text-foreground">
                {formatPrice(property.pricePerNight)}
              </span>
              <span className="text-xs text-muted-foreground"> / night</span>
            </div>
            {property.totalReviews > 0 && (
              <span className="text-xs text-muted-foreground">
                {property.totalReviews} review{property.totalReviews !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}