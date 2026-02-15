import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, Search } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, formatDate } from '@/lib/utils';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function GuestDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/my')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalBookings = bookings.length;
  const upcomingBookings = bookings.filter(
    (b: any) => b.status === 'CONFIRMED' && new Date(b.checkInDate) > new Date()
  ).length;
  const completedBookings = bookings.filter((b: any) => b.status === 'COMPLETED').length;
  const recentBookings = bookings.slice(0, 5);

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    CONFIRMED: 'bg-green-100 text-green-700',
    COMPLETED: 'bg-blue-100 text-blue-700',
    CANCELLED: 'bg-red-100 text-red-700',
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-muted-foreground">Here is an overview of your bookings and activity.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Bookings" value={totalBookings} icon={Calendar} />
        <StatCard title="Upcoming Stays" value={upcomingBookings} icon={Clock} />
        <StatCard title="Completed Stays" value={completedBookings} icon={CheckCircle} />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          to="/search"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Search className="h-4 w-4" />
          Find a Property
        </Link>
        <Link
          to="/guest/bookings"
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
        >
          <Calendar className="h-4 w-4" />
          View All Bookings
        </Link>
      </div>

      {/* Recent Bookings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Bookings</h2>
          {bookings.length > 5 && (
            <Link to="/guest/bookings" className="text-sm text-primary hover:underline">
              View all
            </Link>
          )}
        </div>

        {recentBookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No bookings yet"
            description="Start exploring properties and make your first booking!"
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
          <div className="space-y-3">
            {recentBookings.map((booking: any) => (
              <Link
                key={booking.id}
                to={`/guest/bookings/${booking.id}`}
                className="flex items-center gap-4 bg-white rounded-xl border border-border p-4 hover:shadow-md transition-shadow"
              >
                <img
                  src={booking.property?.photos?.[0]?.url || '/placeholder-property.jpg'}
                  alt={booking.property?.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{booking.property?.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[booking.status] || 'bg-gray-100 text-gray-700'}`}>
                    {booking.status}
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(booking.totalPrice)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
