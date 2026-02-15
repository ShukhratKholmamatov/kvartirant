import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, Calendar, DollarSign, Star, Plus, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, formatDate } from '@/lib/utils';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function LandlordDashboard() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<any[]>([]);
  const [pendingBookings, setPendingBookings] = useState<any[]>([]);
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/properties/my/list').catch(() => ({ data: { data: [] } })),
      api.get('/bookings/landlord/all?status=PENDING').catch(() => ({ data: { data: [] } })),
      api.get('/bookings/landlord/all').catch(() => ({ data: { data: [] } })),
    ])
      .then(([propRes, pendingRes, allRes]) => {
        setProperties(propRes.data.data || []);
        setPendingBookings(pendingRes.data.data || []);
        setAllBookings(allRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalProperties = properties.length;
  const activeBookings = allBookings.filter((b: any) => b.status === 'CONFIRMED').length;
  const totalEarnings = allBookings
    .filter((b: any) => b.status === 'COMPLETED')
    .reduce((sum: number, b: any) => sum + (b.totalPrice || 0), 0);
  const avgRating = properties.length > 0
    ? properties.reduce((sum: number, p: any) => sum + (p.averageRating || 0), 0) / properties.filter((p: any) => p.averageRating > 0).length || 0
    : 0;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Landlord Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user?.firstName}! Here is your property overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Properties" value={totalProperties} icon={Building} />
        <StatCard title="Active Bookings" value={activeBookings} icon={Calendar} />
        <StatCard title="Total Earnings" value={formatPrice(totalEarnings)} icon={DollarSign} />
        <StatCard title="Average Rating" value={avgRating > 0 ? avgRating.toFixed(1) : 'N/A'} icon={Star} />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          to="/landlord/properties/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          Add Property
        </Link>
        <Link
          to="/landlord/properties"
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
        >
          <Building className="h-4 w-4" />
          Manage Properties
        </Link>
        <Link
          to="/landlord/earnings"
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium"
        >
          <DollarSign className="h-4 w-4" />
          View Earnings
        </Link>
      </div>

      {/* Pending Booking Requests */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Pending Booking Requests</h2>
          {pendingBookings.length > 0 && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full font-medium">
              {pendingBookings.length} pending
            </span>
          )}
        </div>

        {pendingBookings.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No pending requests"
            description="You have no booking requests waiting for your response."
          />
        ) : (
          <div className="space-y-3">
            {pendingBookings.slice(0, 5).map((booking: any) => (
              <div
                key={booking.id}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white rounded-xl border border-border p-4"
              >
                <img
                  src={booking.property?.photos?.[0]?.url || '/placeholder-property.jpg'}
                  alt={booking.property?.title}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{booking.property?.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    Guest: {booking.guest?.firstName} {booking.guest?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)} | {formatPrice(booking.totalPrice)}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Link
                    to={`/landlord/properties/${booking.propertyId}/bookings`}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
