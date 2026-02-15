import { useEffect, useState } from 'react';
import { Users, Building, Calendar, MapPin, TrendingUp } from 'lucide-react';
import api from '@/lib/api';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((res) => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and management.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          icon={Users}
        />
        <StatCard
          title="Total Properties"
          value={stats?.totalProperties ?? 0}
          icon={Building}
        />
        <StatCard
          title="Total Bookings"
          value={stats?.totalBookings ?? 0}
          icon={Calendar}
        />
        <StatCard
          title="Pending Approvals"
          value={stats?.pendingApprovals ?? 0}
          icon={TrendingUp}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Cities */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Top Cities
          </h2>
          {stats?.topCities && stats.topCities.length > 0 ? (
            <div className="space-y-3">
              {stats.topCities.map((city: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">{city.name || city.city}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {city.propertyCount || city.count || 0} properties
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No city data available.</p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Platform Summary
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Active Properties', value: stats?.activeProperties ?? stats?.approvedProperties ?? '-' },
              { label: 'Pending Properties', value: stats?.pendingProperties ?? stats?.pendingApprovals ?? '-' },
              { label: 'Active Bookings', value: stats?.activeBookings ?? stats?.confirmedBookings ?? '-' },
              { label: 'Completed Bookings', value: stats?.completedBookings ?? '-' },
              { label: 'Total Reviews', value: stats?.totalReviews ?? '-' },
              { label: 'Landlords', value: stats?.totalLandlords ?? '-' },
              { label: 'Guests', value: stats?.totalGuests ?? '-' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-1 text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
