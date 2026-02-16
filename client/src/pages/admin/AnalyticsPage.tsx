import { useEffect, useState } from 'react';
import { BarChart3, Users, Building, Calendar, Star, UserPlus, Home, ClipboardList } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '@/lib/api';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  // Top cities chart data
  const topCitiesData = (data?.topCities || []).map((city: any) => ({
    name: city.city || city.name || 'Unknown',
    properties: city.count || city.propertyCount || 0,
  }));

  // Booking breakdown for pie chart
  const bookingBreakdown = [
    { name: 'Confirmed', value: data?.confirmedBookings ?? 0, color: '#22c55e' },
    { name: 'Pending', value: data?.pendingBookings ?? 0, color: '#eab308' },
    { name: 'Completed', value: data?.completedBookings ?? 0, color: '#6366f1' },
    { name: 'Cancelled', value: data?.cancelledBookings ?? 0, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // Property breakdown
  const propertyBreakdown = [
    { name: 'Approved', value: data?.approvedProperties ?? 0, color: '#22c55e' },
    { name: 'Pending', value: data?.pendingProperties ?? 0, color: '#eab308' },
    { name: 'Rejected', value: data?.rejectedProperties ?? 0, color: '#ef4444' },
    { name: 'Suspended', value: data?.suspendedProperties ?? 0, color: '#f97316' },
  ].filter(item => item.value > 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform performance and insights.</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard title="Total Users" value={data?.totalUsers ?? 0} icon={Users} />
        <StatCard title="Total Properties" value={data?.totalProperties ?? 0} icon={Building} />
        <StatCard title="Total Bookings" value={data?.totalBookings ?? 0} icon={Calendar} />
        <StatCard title="Total Reviews" value={data?.totalReviews ?? 0} icon={Star} />
      </div>

      {/* Period Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <UserPlus className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-blue-600/70 font-medium uppercase tracking-wider">New Users</p>
              <p className="text-sm text-muted-foreground">Last {data?.period || 'month'}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-700">{data?.newUsers ?? 0}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <ClipboardList className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-emerald-600/70 font-medium uppercase tracking-wider">New Bookings</p>
              <p className="text-sm text-muted-foreground">Last {data?.period || 'month'}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-emerald-700">{data?.newBookings ?? 0}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 rounded-2xl border border-purple-100 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Home className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-purple-600/70 font-medium uppercase tracking-wider">New Properties</p>
              <p className="text-sm text-muted-foreground">Last {data?.period || 'month'}</p>
            </div>
          </div>
          <p className="text-3xl font-bold text-purple-700">{data?.newProperties ?? 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {/* Top Cities Bar Chart */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            Properties by City
          </h2>
          {topCitiesData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCitiesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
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
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar dataKey="properties" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
              No city data available
            </div>
          )}
        </div>

        {/* Booking Breakdown Pie */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            Booking Breakdown
          </h2>
          {bookingBreakdown.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={220}>
                <PieChart>
                  <Pie
                    data={bookingBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {bookingBreakdown.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {bookingBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">
              No booking data
            </div>
          )}
        </div>
      </div>

      {/* Bottom row: breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Property Status */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5">Property Status</h2>
          <div className="space-y-4">
            {propertyBreakdown.map((item) => {
              const pct = data?.totalProperties ? Math.round((item.value / data.totalProperties) * 100) : 0;
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm">{item.name}</span>
                    <span className="text-sm font-semibold">{item.value}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Breakdown */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5">User Roles</h2>
          <div className="space-y-4">
            {[
              { label: 'Guests', value: data?.totalGuests ?? 0, color: '#6366f1' },
              { label: 'Landlords', value: data?.totalLandlords ?? 0, color: '#22c55e' },
              { label: 'Admins', value: data?.totalAdmins ?? 0, color: '#8b5cf6' },
            ].map((item) => {
              const pct = data?.totalUsers ? Math.round((item.value / data.totalUsers) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm">{item.label}</span>
                    <span className="text-sm font-semibold">{item.value} <span className="text-muted-foreground font-normal">({pct}%)</span></span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="bg-white rounded-2xl border border-border/60 p-6 shadow-sm">
          <h2 className="font-semibold text-base mb-5">Key Metrics</h2>
          <div className="space-y-4">
            {[
              {
                label: 'Booking Rate',
                value: data?.totalUsers && data?.totalBookings
                  ? `${((data.totalBookings / data.totalUsers) * 100).toFixed(1)}%`
                  : 'N/A',
                desc: 'Bookings per user',
              },
              {
                label: 'Approval Rate',
                value: data?.totalProperties && data?.approvedProperties
                  ? `${((data.approvedProperties / data.totalProperties) * 100).toFixed(1)}%`
                  : 'N/A',
                desc: 'Properties approved',
              },
              {
                label: 'Completion Rate',
                value: data?.totalBookings && data?.completedBookings
                  ? `${((data.completedBookings / data.totalBookings) * 100).toFixed(1)}%`
                  : 'N/A',
                desc: 'Bookings completed',
              },
            ].map((item) => (
              <div key={item.label} className="p-3.5 rounded-xl bg-slate-50 border border-border/40">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-lg font-bold text-primary">{item.value}</span>
                </div>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}