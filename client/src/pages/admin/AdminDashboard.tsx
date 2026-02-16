import { useEffect, useState } from 'react';
import { Users, Building, Calendar, MapPin, TrendingUp, ClipboardList } from 'lucide-react';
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

  const totalUsers = stats?.users?.total ?? 0;
  const totalProperties = stats?.properties?.total ?? 0;
  const totalBookings = stats?.bookings?.total ?? 0;
  const pendingApprovals = stats?.properties?.pending ?? 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform overview and management.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={Users}
        />
        <StatCard
          title="Total Properties"
          value={totalProperties}
          icon={Building}
        />
        <StatCard
          title="Total Bookings"
          value={totalBookings}
          icon={Calendar}
        />
        <StatCard
          title="Pending Approvals"
          value={pendingApprovals}
          icon={ClipboardList}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Cities */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <MapPin className="h-4 w-4 text-primary" />
            </div>
            Top Cities
          </h2>
          {stats?.topCities && stats.topCities.length > 0 ? (
            <div className="space-y-3">
              {stats.topCities.map((city: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">{city.name || city.city}</span>
                  </div>
                  <span className="text-sm text-muted-foreground font-medium">
                    {city.propertyCount || city.count || 0} properties
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">No city data available.</p>
          )}
        </div>

        {/* Platform Summary */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            Platform Summary
          </h2>
          <div className="space-y-1">
            {[
              { label: 'Active Properties', value: stats?.properties?.approved ?? '-' },
              { label: 'Pending Properties', value: stats?.properties?.pending ?? '-' },
              { label: 'Active Bookings', value: stats?.bookings?.confirmed ?? '-' },
              { label: 'Completed Bookings', value: stats?.bookings?.completed ?? '-' },
              { label: 'Landlords', value: stats?.users?.landlords ?? '-' },
              { label: 'Guests', value: stats?.users?.guests ?? '-' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-sm font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}