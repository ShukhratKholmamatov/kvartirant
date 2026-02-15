import { Link } from 'react-router-dom';
import { MapPin, Star, Heart } from 'lucide-react';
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
      <div className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={primaryPhoto}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {isAuthenticated && (
            <button
              onClick={handleFavorite}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
            >
              <Heart
                className={`h-5 w-5 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
              />
            </button>
          )}
          <div className="absolute bottom-3 left-3">
            <span className="bg-white/90 text-xs font-medium px-2 py-1 rounded">
              {property.propertyType}
            </span>
          </div>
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
                <span className="font-medium">{property.averageRating.toFixed(1)}</span>
                <span className="text-muted-foreground ml-1">({property.totalReviews})</span>
              </div>
            )}
          </div>

          <h3 className="font-semibold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>

          <div className="flex items-center text-sm text-muted-foreground mb-3">
            <span>{property.rooms} rooms</span>
            <span className="mx-2">&middot;</span>
            <span>{property.maxGuests} guests</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-primary">
                {formatPrice(property.pricePerNight)}
              </span>
              <span className="text-sm text-muted-foreground"> / night</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
