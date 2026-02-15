import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import StatCard from '@/components/shared/StatCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

interface MonthlyBreakdown {
  month: string;
  year: number;
  total: number;
  count: number;
}

export default function EarningsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/landlord/all?status=COMPLETED')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalEarnings = bookings.reduce((sum: number, b: any) => sum + (b.totalPrice || 0), 0);
  const totalCompleted = bookings.length;
  const avgPerBooking = totalCompleted > 0 ? totalEarnings / totalCompleted : 0;

  // Monthly breakdown
  const monthlyMap = new Map<string, MonthlyBreakdown>();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  bookings.forEach((b: any) => {
    const date = new Date(b.checkOutDate || b.completedAt || b.updatedAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const existing = monthlyMap.get(key);
    if (existing) {
      existing.total += b.totalPrice || 0;
      existing.count += 1;
    } else {
      monthlyMap.set(key, {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        total: b.totalPrice || 0,
        count: 1,
      });
    }
  });

  const monthlyBreakdown = Array.from(monthlyMap.values()).sort(
    (a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return monthNames.indexOf(b.month) - monthNames.indexOf(a.month);
    }
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Earnings</h1>
      <p className="text-muted-foreground mb-8">Track your income from completed bookings.</p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Earnings" value={formatPrice(totalEarnings)} icon={DollarSign} />
        <StatCard title="Completed Bookings" value={totalCompleted} icon={CheckCircle} />
        <StatCard title="Avg. per Booking" value={formatPrice(avgPerBooking)} icon={TrendingUp} />
      </div>

      {/* Monthly Breakdown */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Monthly Breakdown</h2>

        {monthlyBreakdown.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No earnings yet"
            description="Completed bookings will appear here with earning details."
          />
        ) : (
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-gray-50">
                  <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">Month</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">Bookings</th>
                  <th className="text-right px-5 py-3 text-sm font-medium text-muted-foreground">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {monthlyBreakdown.map((m, i) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3 text-sm font-medium">{m.month} {m.year}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{m.count} bookings</td>
                    <td className="px-5 py-3 text-sm font-bold text-right">{formatPrice(m.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Completed Bookings */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Completed Bookings</h2>

        {bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No completed bookings yet.</p>
        ) : (
          <div className="space-y-3">
            {bookings.slice(0, 10).map((booking: any) => (
              <div
                key={booking.id}
                className="flex items-center gap-4 bg-white rounded-xl border border-border p-4"
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{booking.property?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.guest?.firstName} {booking.guest?.lastName} &middot;{' '}
                    {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                  </p>
                </div>
                <span className="text-sm font-bold flex-shrink-0">
                  {formatPrice(booking.totalPrice)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
