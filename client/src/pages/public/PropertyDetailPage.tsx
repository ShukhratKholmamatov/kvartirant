import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Users, Bath, Maximize, Clock, Heart, MessageSquare, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [property, setProperty] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [bookingData, setBookingData] = useState({ checkIn: '', checkOut: '', guests: 1 });
  const [pricing, setPricing] = useState<any>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (slug) {
      api.get(`/properties/${slug}`)
        .then(res => {
          setProperty(res.data.data);
          return api.get(`/reviews/property/${res.data.data.id}`);
        })
        .then(res => setReviews(res.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [slug]);

  const calculatePrice = async () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !property) return;
    try {
      const res = await api.post('/bookings/calculate-price', {
        propertyId: property.id,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
      });
      setPricing(res.data.data);
    } catch {
      setPricing(null);
    }
  };

  useEffect(() => {
    if (bookingData.checkIn && bookingData.checkOut) {
      calculatePrice();
    }
  }, [bookingData.checkIn, bookingData.checkOut]);

  const handleBooking = async () => {
    if (!isAuthenticated || !property) return;
    setBookingLoading(true);
    setBookingError('');

    try {
      await api.post('/bookings', {
        propertyId: property.id,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        numberOfGuests: bookingData.guests,
      });
      setBookingSuccess(true);
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!property) return <div className="text-center py-20">Property not found</div>;

  const photos = property.photos || [];
  const amenityList = property.amenities?.map((pa: any) => pa.amenity) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">{property.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            {property.city}{property.district ? `, ${property.district}` : ''}
          </div>
          {property.averageRating > 0 && (
            <div className="flex items-center">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
              {property.averageRating.toFixed(1)} ({property.totalReviews} reviews)
            </div>
          )}
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="mb-8">
        {photos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded-xl overflow-hidden">
            <div className="aspect-[4/3]">
              <img
                src={photos[selectedImage]?.url}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {photos.slice(0, 4).map((photo: any, idx: number) => (
                <div
                  key={photo.id}
                  className="aspect-[4/3] cursor-pointer"
                  onClick={() => setSelectedImage(idx)}
                >
                  <img src={photo.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="aspect-[16/9] bg-gray-100 rounded-xl flex items-center justify-center text-muted-foreground">
            No photos available
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Host info */}
          <div className="flex items-center justify-between pb-6 border-b border-border">
            <div>
              <h2 className="text-xl font-semibold">
                {property.propertyType} hosted by {property.landlord.firstName}
              </h2>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                <span>{property.rooms} rooms</span>
                <span>{property.bathrooms} bathrooms</span>
                <span>{property.maxGuests} guests max</span>
                {property.areaSquareMeters && <span>{property.areaSquareMeters} m²</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {property.landlord.avatarUrl ? (
                <img src={property.landlord.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                  {property.landlord.firstName.charAt(0)}
                </div>
              )}
              {property.landlord.verifiedBadge && (
                <CheckCircle className="h-5 w-5 text-primary" />
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3">About this property</h3>
            <p className="text-muted-foreground whitespace-pre-line">{property.description}</p>
          </div>

          {/* Amenities */}
          {amenityList.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {amenityList.map((amenity: any) => (
                  <div key={amenity.id} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{amenity.nameRu || amenity.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* House Rules */}
          {property.houseRules && (
            <div>
              <h3 className="text-lg font-semibold mb-3">House Rules</h3>
              <p className="text-muted-foreground">{property.houseRules}</p>
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Check-in: {property.checkInTime}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Check-out: {property.checkOutTime}
                </div>
              </div>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Reviews {property.totalReviews > 0 && `(${property.totalReviews})`}
            </h3>
            {reviews.length > 0 ? (
              <div className="space-y-6">
                {reviews.map((review: any) => (
                  <div key={review.id} className="border-b border-border pb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">
                        {review.guest.firstName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{review.guest.firstName} {review.guest.lastName}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                      </div>
                      <div className="ml-auto flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
                        <span className="text-sm font-medium">{review.overallRating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                    {review.reply && (
                      <div className="mt-3 ml-6 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Host reply:</p>
                        <p className="text-sm">{review.reply.comment}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Right: Booking Widget */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-xl border border-border p-6 shadow-lg">
            <div className="text-2xl font-bold mb-1">
              {formatPrice(Number(property.pricePerNight))}
              <span className="text-base font-normal text-muted-foreground"> / night</span>
            </div>

            {property.pricePerWeek && (
              <p className="text-sm text-muted-foreground">
                {formatPrice(Number(property.pricePerWeek))} / week
              </p>
            )}
            {property.pricePerMonth && (
              <p className="text-sm text-muted-foreground">
                {formatPrice(Number(property.pricePerMonth))} / month
              </p>
            )}

            <hr className="my-4 border-border" />

            {bookingSuccess ? (
              <div className="text-center py-6">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <h3 className="font-semibold text-lg mb-1">Booking Requested!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  The landlord will review your request.
                </p>
                <Link to="/bookings" className="text-primary text-sm hover:underline">
                  View my bookings
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Check-in</label>
                    <input
                      type="date"
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkIn: e.target.value }))}
                      className="w-full px-3 py-2 border border-input rounded-lg text-sm"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Check-out</label>
                    <input
                      type="date"
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData(prev => ({ ...prev, checkOut: e.target.value }))}
                      className="w-full px-3 py-2 border border-input rounded-lg text-sm"
                      min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={property.maxGuests}
                      value={bookingData.guests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-input rounded-lg text-sm"
                    />
                  </div>
                </div>

                {pricing && (
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span>{formatPrice(pricing.nightlyRate)} x {pricing.numberOfNights} nights</span>
                      <span>{formatPrice(pricing.subtotal)}</span>
                    </div>
                    {pricing.cleaningFee > 0 && (
                      <div className="flex justify-between">
                        <span>Cleaning fee</span>
                        <span>{formatPrice(pricing.cleaningFee)}</span>
                      </div>
                    )}
                    <hr className="border-border" />
                    <div className="flex justify-between font-bold text-base">
                      <span>Total</span>
                      <span>{formatPrice(pricing.totalPrice)}</span>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-3">
                    {bookingError}
                  </div>
                )}

                {isAuthenticated && user?.role === 'GUEST' ? (
                  <button
                    onClick={handleBooking}
                    disabled={!bookingData.checkIn || !bookingData.checkOut || bookingLoading}
                    className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {bookingLoading ? 'Booking...' : 'Request to Book'}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="block text-center w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                  >
                    Log in to Book
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
