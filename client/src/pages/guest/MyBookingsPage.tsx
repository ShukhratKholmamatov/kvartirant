import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

const STATUS_TABS = ['All', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('All');

  useEffect(() => {
    api.get('/bookings/my')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = activeTab === 'All'
    ? bookings
    : bookings.filter((b: any) => b.status === activeTab);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Bookings</h1>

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
          title="No bookings found"
          description={activeTab === 'All' ? 'You have not made any bookings yet.' : `No ${activeTab.toLowerCase()} bookings.`}
          action={
            <Link
              to="/search"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
            >
              Search Properties
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((booking: any) => (
            <Link
              key={booking.id}
              to={`/guest/bookings/${booking.id}`}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white rounded-xl border border-border p-4 hover:shadow-md transition-shadow group"
            >
              {/* Property Thumbnail */}
              <img
                src={booking.property?.photos?.[0]?.url || '/placeholder-property.jpg'}
                alt={booking.property?.title}
                className="w-full sm:w-24 h-32 sm:h-20 rounded-lg object-cover flex-shrink-0"
              />

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm group-hover:text-primary transition-colors truncate">
                  {booking.property?.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {booking.numberOfGuests} guest{booking.numberOfGuests > 1 ? 's' : ''}
                </p>
              </div>

              {/* Status & Price */}
              <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 flex-shrink-0">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[booking.status] || 'bg-gray-100 text-gray-700'}`}>
                  {booking.status}
                </span>
                <span className="text-sm font-bold">{formatPrice(booking.totalPrice)}</span>
              </div>

              <ChevronRight className="h-5 w-5 text-muted-foreground hidden sm:block flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
