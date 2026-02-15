import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle, XCircle, Clock, User } from 'lucide-react';
import api from '@/lib/api';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const STATUS_TABS = ['All', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

export default function PropertyBookingsPage() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const [bookings, setBookings] = useState<any[]>([]);
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get(`/bookings/property/${propertyId}`).catch(() => ({ data: { data: [] } })),
      api.get(`/properties/${propertyId}`).catch(() => ({ data: { data: null } })),
    ])
      .then(([bookingsRes, propRes]) => {
        setBookings(bookingsRes.data.data || []);
        setProperty(propRes.data.data);
      })
      .finally(() => setLoading(false));
  }, [propertyId]);

  const handleAction = async (bookingId: string, action: 'confirm' | 'reject' | 'complete') => {
    setActionLoading(bookingId);
    try {
      await api.post(`/bookings/${bookingId}/${action}`);
      const statusMap: Record<string, string> = {
        confirm: 'CONFIRMED',
        reject: 'CANCELLED',
        complete: 'COMPLETED',
      };
      setBookings(bookings.map((b: any) =>
        b.id === bookingId ? { ...b, status: statusMap[action] } : b
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to ${action} booking`);
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = activeTab === 'All'
    ? bookings
    : bookings.filter((b: any) => b.status === activeTab);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        to="/landlord/properties"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to properties
      </Link>

      <h1 className="text-2xl font-bold mb-1">
        Bookings {property ? `for "${property.title}"` : ''}
      </h1>
      <p className="text-muted-foreground text-sm mb-6">
        Manage booking requests for this property.
      </p>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === 'All'
            ? bookings.length
            : bookings.filter((b: any) => b.status === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                activeTab === tab
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {tab === 'All' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()} ({count})
            </button>
          );
        })}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings"
          description={activeTab === 'All' ? 'This property has no bookings yet.' : `No ${activeTab.toLowerCase()} bookings.`}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((booking: any) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl border border-border p-5"
            >
              <div className="flex flex-col sm:flex-row items-start gap-4">
                {/* Guest Info */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {booking.guest?.firstName} {booking.guest?.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{booking.guest?.email}</p>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    <div>
                      <span className="text-muted-foreground">Check-in: </span>
                      <span className="font-medium">{formatDate(booking.checkInDate)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Check-out: </span>
                      <span className="font-medium">{formatDate(booking.checkOutDate)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Guests: </span>
                      <span className="font-medium">{booking.numberOfGuests}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total: </span>
                      <span className="font-bold">{formatPrice(booking.totalPrice)}</span>
                    </div>
                  </div>
                  {booking.notes && (
                    <p className="text-xs text-muted-foreground mt-2 italic">Note: {booking.notes}</p>
                  )}
                </div>

                {/* Status & Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[booking.status] || 'bg-gray-100 text-gray-700'}`}>
                    {booking.status}
                  </span>

                  {booking.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAction(booking.id, 'confirm')}
                        disabled={actionLoading === booking.id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium disabled:opacity-50"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction(booking.id, 'reject')}
                        disabled={actionLoading === booking.id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs font-medium disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}

                  {booking.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleAction(booking.id, 'complete')}
                      disabled={actionLoading === booking.id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium disabled:opacity-50"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      Complete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
