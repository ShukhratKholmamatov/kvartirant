import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Clock, CheckCircle, BedDouble, Bath, Users, Maximize, ArrowLeft, Share2 } from 'lucide-react';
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
  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mb-5">
          <MapPin className="h-10 w-10 text-muted-foreground/60" />
        </div>
        <h2 className="text-xl font-bold mb-2">Property not found</h2>
        <p className="text-muted-foreground text-sm mb-6">This property may have been removed or doesn't exist.</p>
        <Link to="/search" className="px-5 py-2.5 bg-primary text-white rounded-xl font-medium text-sm hover:bg-primary/90 transition-colors">
          Browse Properties
        </Link>
      </div>
    );
  }

  const photos = property.photos || [];
  const amenityList = property.amenities?.map((pa: any) => pa.amenity) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back + Title */}
      <div className="mb-6">
        <Link to="/search" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{property.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {property.city}{property.district ? `, ${property.district}` : ''}
              </div>
              {property.averageRating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span className="font-medium text-foreground">{property.averageRating.toFixed(1)}</span>
                  <span>({property.totalReviews} reviews)</span>
                </div>
              )}
            </div>
          </div>
          <button className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border border-border hover:bg-secondary transition-colors">
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="mb-8">
        {photos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] cursor-pointer" onClick={() => setSelectedImage(0)}>
              <img
                src={photos[selectedImage]?.url}
                alt={property.title}
                className="w-full h-full object-cover hover:opacity-95 transition-opacity"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {photos.slice(0, 4).map((photo: any, idx: number) => (
                <div
                  key={photo.id}
                  className={`aspect-[4/3] cursor-pointer relative ${selectedImage === idx ? 'ring-2 ring-primary ring-inset' : ''}`}
                  onClick={() => setSelectedImage(idx)}
                >
                  <img src={photo.url} alt="" className="w-full h-full object-cover hover:opacity-95 transition-opacity" />
                  {idx === 3 && photos.length > 5 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white font-semibold">+{photos.length - 4} more</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="aspect-[16/9] bg-slate-100 rounded-2xl flex items-center justify-center text-muted-foreground">
            No photos available
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Host info + quick facts */}
          <div className="flex items-center justify-between pb-6 border-b border-border">
            <div>
              <h2 className="text-xl font-bold">
                {property.propertyType} hosted by {property.landlord.firstName}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
                <span className="flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4" />
                  {property.rooms} rooms
                </span>
                <span className="flex items-center gap-1.5">
                  <Bath className="h-4 w-4" />
                  {property.bathrooms} bath
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  {property.maxGuests} guests
                </span>
                {property.areaSquareMeters && (
                  <span className="flex items-center gap-1.5">
                    <Maximize className="h-4 w-4" />
                    {property.areaSquareMeters} m&sup2;
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {property.landlord.avatarUrl ? (
                <img src={property.landlord.avatarUrl} alt="" className="h-14 w-14 rounded-2xl object-cover border-2 border-white shadow-sm" />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white text-lg font-bold shadow-sm">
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
            <h3 className="text-lg font-bold mb-3">About this property</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{property.description}</p>
          </div>

          {/* Amenities */}
          {amenityList.length > 0 && (
            <div>
              <h3 className="text-lg font-bold mb-4">What this place offers</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {amenityList.map((amenity: any) => (
                  <div key={amenity.id} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-border/40">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span className="text-sm">{amenity.nameRu || amenity.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* House Rules */}
          {property.houseRules && (
            <div>
              <h3 className="text-lg font-bold mb-3">House Rules</h3>
              <p className="text-muted-foreground leading-relaxed mb-3">{property.houseRules}</p>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 rounded-xl border border-border/40 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Check-in: <strong>{property.checkInTime}</strong></span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 rounded-xl border border-border/40 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Check-out: <strong>{property.checkOutTime}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* Reviews */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <h3 className="text-lg font-bold">Reviews</h3>
              {property.totalReviews > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span className="text-sm font-bold">{property.averageRating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">({property.totalReviews})</span>
                </div>
              )}
            </div>

            {reviews.length > 0 ? (
              <div className="space-y-5">
                {reviews.map((review: any) => (
                  <div key={review.id} className="p-5 rounded-2xl bg-slate-50/80 border border-border/40">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-bold text-primary">
                        {review.guest.firstName.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{review.guest.firstName} {review.guest.lastName}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-1 bg-white rounded-lg border border-border/50">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-bold">{review.overallRating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
                    {review.reply && (
                      <div className="mt-3 ml-4 p-4 bg-white rounded-xl border border-border/40">
                        <p className="text-xs font-semibold text-muted-foreground mb-1.5">Host reply:</p>
                        <p className="text-sm leading-relaxed">{review.reply.comment}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-slate-50/50 rounded-2xl border border-border/40">
                <Star className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No reviews yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Widget */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 bg-white rounded-2xl border border-border/60 p-6 shadow-xl shadow-black/5">
            <div className="text-2xl font-bold mb-1">
              {formatPrice(Number(property.pricePerNight))}
              <span className="text-base font-normal text-muted-foreground"> / night</span>
            </div>

            <div className="flex flex-wrap gap-3 mt-1">
              {property.pricePerWeek && (
                <span className="text-xs text-muted-foreground bg-slate-50 px-2.5 py-1 rounded-lg">
                  {formatPrice(Number(property.pricePerWeek))} / week
                </span>
              )}
              {property.pricePerMonth && (
                <span className="text-xs text-muted-foreground bg-slate-50 px-2.5 py-1 rounded-lg">
                  {formatPrice(Number(property.pricePerMonth))} / month
                </span>
              )}
            </div>

            <hr className="my-5 border-border" />

            {bookingSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-emerald-500" />
                </div>
                <h3 className="font-bold text-lg mb-1">Booking Requested!</h3>
                <p className="text-sm text-muted-foreground mb-5">
                  The landlord will review your request.
                </p>
                <Link to="/bookings" className="text-primary text-sm font-semibold hover:underline">
                  View my bookings
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Check-in</label>
                      <input
                        type="date"
                        value={bookingData.checkIn}
                        onChange={(e) => setBookingData(prev => ({ ...prev, checkIn: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Check-out</label>
                      <input
                        type="date"
                        value={bookingData.checkOut}
                        onChange={(e) => setBookingData(prev => ({ ...prev, checkOut: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                        min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={property.maxGuests}
                      value={bookingData.guests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {pricing && (
                  <div className="space-y-2.5 mb-5 p-4 bg-slate-50 rounded-xl text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{formatPrice(pricing.nightlyRate)} x {pricing.numberOfNights} nights</span>
                      <span className="font-medium">{formatPrice(pricing.subtotal)}</span>
                    </div>
                    {pricing.cleaningFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Cleaning fee</span>
                        <span className="font-medium">{formatPrice(pricing.cleaningFee)}</span>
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
                  <div className="bg-destructive/10 text-destructive text-sm p-3.5 rounded-xl mb-4 font-medium">
                    {bookingError}
                  </div>
                )}

                {isAuthenticated && user?.role === 'GUEST' ? (
                  <button
                    onClick={handleBooking}
                    disabled={!bookingData.checkIn || !bookingData.checkOut || bookingLoading}
                    className="w-full py-3.5 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all disabled:opacity-50 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/25"
                  >
                    {bookingLoading ? 'Booking...' : 'Request to Book'}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="block text-center w-full py-3.5 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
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