import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Building, Calendar } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import api from '@/lib/api';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/analytics').catch(() => ({ data: { data: null } })),
      api.get('/admin/dashboard').catch(() => ({ data: { data: null } })),
    ])
      .then(([analyticsRes, dashboardRes]) => {
        setAnalytics(analyticsRes.data.data);
        setDashboard(dashboardRes.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = { ...dashboard, ...analytics };

  // Top cities chart data
  const topCitiesData = (stats?.topCities || []).map((city: any) => ({
    name: city.name || city.city || 'Unknown',
    properties: city.propertyCount || city.count || 0,
  }));

  // Monthly trend data (placeholder if not available from API)
  const monthlyTrends = stats?.monthlyTrends || stats?.monthlyBookings || [
    { month: 'Jan', bookings: 0, users: 0 },
    { month: 'Feb', bookings: 0, users: 0 },
    { month: 'Mar', bookings: 0, users: 0 },
    { month: 'Apr', bookings: 0, users: 0 },
    { month: 'May', bookings: 0, users: 0 },
    { month: 'Jun', bookings: 0, users: 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Platform performance and insights.</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Users" value={stats?.totalUsers ?? 0} icon={Users} />
        <StatCard title="Total Properties" value={stats?.totalProperties ?? 0} icon={Building} />
        <StatCard title="Total Bookings" value={stats?.totalBookings ?? 0} icon={Calendar} />
        <StatCard
          title="Conversion Rate"
          value={
            stats?.totalBookings && stats?.totalUsers
              ? `${((stats.totalBookings / stats.totalUsers) * 100).toFixed(1)}%`
              : 'N/A'
          }
          icon={TrendingUp}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Cities Bar Chart */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Properties by City
          </h2>
          {topCitiesData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCitiesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="properties" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
              No city data available
            </div>
          )}
        </div>

        {/* Trends Line Chart */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Monthly Trends
          </h2>
          {monthlyTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="bookings"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Bookings"
                />
                {monthlyTrends[0]?.users !== undefined && (
                  <Line
                    type="monotone"
                    dataKey="users"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    name="New Users"
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
              No trend data available
            </div>
          )}
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Status Breakdown */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Booking Breakdown</h2>
          <div className="space-y-3">
            {[
              { label: 'Pending', value: stats?.pendingBookings ?? 0, color: 'bg-yellow-500' },
              { label: 'Confirmed', value: stats?.confirmedBookings ?? stats?.activeBookings ?? 0, color: 'bg-green-500' },
              { label: 'Completed', value: stats?.completedBookings ?? 0, color: 'bg-blue-500' },
              { label: 'Cancelled', value: stats?.cancelledBookings ?? 0, color: 'bg-red-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <span className="text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Property Status Breakdown */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">Property Breakdown</h2>
          <div className="space-y-3">
            {[
              { label: 'Approved', value: stats?.approvedProperties ?? stats?.activeProperties ?? 0, color: 'bg-green-500' },
              { label: 'Pending Approval', value: stats?.pendingProperties ?? stats?.pendingApprovals ?? 0, color: 'bg-yellow-500' },
              { label: 'Rejected', value: stats?.rejectedProperties ?? 0, color: 'bg-red-500' },
              { label: 'Suspended', value: stats?.suspendedProperties ?? 0, color: 'bg-orange-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <span className="text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* User Role Breakdown */}
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold mb-4">User Breakdown</h2>
          <div className="space-y-3">
            {[
              { label: 'Guests', value: stats?.totalGuests ?? 0, color: 'bg-blue-500' },
              { label: 'Landlords', value: stats?.totalLandlords ?? 0, color: 'bg-green-500' },
              { label: 'Admins', value: stats?.totalAdmins ?? 0, color: 'bg-purple-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <span className="text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
