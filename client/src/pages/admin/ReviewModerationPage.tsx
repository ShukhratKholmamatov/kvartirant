import { useEffect, useState } from 'react';
import { Star, Eye, EyeOff, Trash2, MessageSquare, Search } from 'lucide-react';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function ReviewModerationPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    api.get('/admin/reviews')
      .then((res) => setReviews(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleTogglePublish = async (id: string) => {
    setActionLoading(id);
    try {
      await api.put(`/admin/reviews/${id}/toggle`);
      setReviews(reviews.map((r: any) =>
        r.id === id ? { ...r, isPublished: !r.isPublished } : r
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    setActionLoading(id);
    try {
      await api.delete(`/admin/reviews/${id}`);
      setReviews(reviews.filter((r: any) => r.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = reviews.filter((r: any) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      (r.comment || '').toLowerCase().includes(searchLower) ||
      `${r.guest?.firstName || ''} ${r.guest?.lastName || ''}`.toLowerCase().includes(searchLower) ||
      (r.property?.title || '').toLowerCase().includes(searchLower)
    );
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Review Moderation</h1>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by comment, guest, or property..."
          className="w-full pl-10 pr-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Reviews Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews found"
          description="No reviews match your search criteria."
        />
      ) : (
        <div className="bg-white rounded-xl border border-border overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Guest</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Property</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Rating</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Comment</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Date</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r: any) => (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">
                    {r.guest?.firstName} {r.guest?.lastName}
                  </td>
                  <td className="px-4 py-3 text-sm truncate max-w-[150px]">
                    {r.property?.title || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= (r.overallRating || r.rating || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground max-w-[250px]">
                    <p className="truncate">{r.comment || '-'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      r.isPublished !== false
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {r.isPublished !== false ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {r.createdAt ? formatDate(r.createdAt) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleTogglePublish(r.id)}
                        disabled={actionLoading === r.id}
                        className="p-1.5 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-50"
                        title={r.isPublished !== false ? 'Hide' : 'Publish'}
                      >
                        {r.isPublished !== false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={actionLoading === r.id}
                        className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
