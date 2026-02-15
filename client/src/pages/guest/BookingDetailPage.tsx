import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar, MapPin, User, Star, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft,
} from 'lucide-react';
import api from '@/lib/api';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  PENDING: { color: 'text-yellow-600 bg-yellow-100', icon: Clock, label: 'Pending' },
  CONFIRMED: { color: 'text-green-600 bg-green-100', icon: CheckCircle, label: 'Confirmed' },
  COMPLETED: { color: 'text-blue-600 bg-blue-100', icon: CheckCircle, label: 'Completed' },
  CANCELLED: { color: 'text-red-600 bg-red-100', icon: XCircle, label: 'Cancelled' },
};

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Review form
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then((res) => setBooking(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load booking'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      await api.post(`/bookings/${id}/cancel`);
      setBooking({ ...booking, status: 'CANCELLED' });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      await api.post('/reviews', {
        bookingId: id,
        overallRating: rating,
        comment,
      });
      setReviewSubmitted(true);
      setShowReview(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Error</h2>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Link to="/guest/bookings" className="text-primary hover:underline">
          Back to bookings
        </Link>
      </div>
    );
  }

  if (!booking) return null;

  const status = statusConfig[booking.status] || statusConfig.PENDING;
  const StatusIcon = status.icon;
  const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
  const canReview = booking.status === 'COMPLETED' && !booking.review && !reviewSubmitted;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        to="/guest/bookings"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to bookings
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold mb-1">Booking Details</h1>
          <p className="text-sm text-muted-foreground">Booking ID: {booking.id}</p>
        </div>
        <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium', status.color)}>
          <StatusIcon className="h-4 w-4" />
          {status.label}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Property Info */}
          <div className="bg-white rounded-xl border border-border p-5">
            <h2 className="font-semibold mb-4">Property</h2>
            <div className="flex gap-4">
              <img
                src={booking.property?.photos?.[0]?.url || '/placeholder-property.jpg'}
                alt={booking.property?.title}
                className="w-24 h-20 rounded-lg object-cover flex-shrink-0"
              />
              <div>
                <Link
                  to={`/property/${booking.property?.slug}`}
                  className="font-semibold hover:text-primary transition-colors"
                >
                  {booking.property?.title}
                </Link>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {booking.property?.city}, {booking.property?.address}
                </div>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white rounded-xl border border-border p-5">
            <h2 className="font-semibold mb-4">Stay Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Check-in</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{formatDate(booking.checkInDate)}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Check-out</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{formatDate(booking.checkOutDate)}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Guests</p>
                <span className="font-medium text-sm">{booking.numberOfGuests}</span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Nights</p>
                <span className="font-medium text-sm">{booking.totalNights || '-'}</span>
              </div>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="bg-white rounded-xl border border-border p-5">
            <h2 className="font-semibold mb-4">Status Timeline</h2>
            <div className="space-y-4">
              {[
                { status: 'PENDING', label: 'Booking requested', date: booking.createdAt },
                ...(booking.status === 'CONFIRMED' || booking.status === 'COMPLETED'
                  ? [{ status: 'CONFIRMED', label: 'Booking confirmed', date: booking.confirmedAt || booking.updatedAt }]
                  : []),
                ...(booking.status === 'COMPLETED'
                  ? [{ status: 'COMPLETED', label: 'Stay completed', date: booking.completedAt || booking.updatedAt }]
                  : []),
                ...(booking.status === 'CANCELLED'
                  ? [{ status: 'CANCELLED', label: 'Booking cancelled', date: booking.cancelledAt || booking.updatedAt }]
                  : []),
              ].map((step, i) => {
                const stepConfig = statusConfig[step.status];
                const StepIcon = stepConfig.icon;
                return (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', stepConfig.color)}>
                      <StepIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{step.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(step.date)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Landlord Info */}
          {booking.property?.landlord && (
            <div className="bg-white rounded-xl border border-border p-5">
              <h2 className="font-semibold mb-4">Landlord</h2>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {booking.property.landlord.firstName} {booking.property.landlord.lastName}
                  </p>
                  {booking.property.landlord.verifiedBadge && (
                    <span className="text-xs text-green-600">Verified landlord</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Cancel Button */}
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="w-full py-2.5 border-2 border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium text-sm disabled:opacity-50"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Booking'}
            </button>
          )}

          {/* Review Section */}
          {canReview && !showReview && (
            <button
              onClick={() => setShowReview(true)}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
            >
              Leave a Review
            </button>
          )}

          {reviewSubmitted && (
            <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
              Thank you! Your review has been submitted.
            </div>
          )}

          {showReview && (
            <form onSubmit={handleReview} className="bg-white rounded-xl border border-border p-5 space-y-4">
              <h2 className="font-semibold">Write a Review</h2>

              {/* Star Rating */}
              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={cn(
                          'h-7 w-7 transition-colors',
                          star <= rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-medium mb-1.5">Comment</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  rows={4}
                  placeholder="Share your experience..."
                  className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReview(false)}
                  className="px-5 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sidebar - Price Breakdown */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-border p-5 sticky top-24">
            <h2 className="font-semibold mb-4">Price Breakdown</h2>
            <div className="space-y-3 text-sm">
              {booking.pricePerNight && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {formatPrice(booking.pricePerNight)} x {booking.totalNights || '-'} nights
                  </span>
                  <span>{formatPrice(booking.pricePerNight * (booking.totalNights || 1))}</span>
                </div>
              )}
              {booking.cleaningFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cleaning fee</span>
                  <span>{formatPrice(booking.cleaningFee)}</span>
                </div>
              )}
              {booking.serviceFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service fee</span>
                  <span>{formatPrice(booking.serviceFee)}</span>
                </div>
              )}
              <hr className="border-border" />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPrice(booking.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
