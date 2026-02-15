import { useEffect, useState } from 'react';
import { Building, CheckCircle, XCircle, Star, Trash2, Search } from 'lucide-react';
import api from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import { PROPERTY_STATUSES } from '@/lib/constants';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

const STATUS_TABS = ['All', 'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'] as const;

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  SUSPENDED: 'bg-orange-100 text-orange-700',
};

const statusLabels: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  SUSPENDED: 'Suspended',
};

export default function PropertyManagementPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Reject modal
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    api.get('/admin/properties')
      .then((res) => setProperties(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await api.put(`/admin/properties/${id}/approve`);
      setProperties(properties.map((p: any) =>
        p.id === id ? { ...p, status: 'APPROVED' } : p
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setActionLoading(rejectModal);
    try {
      await api.put(`/admin/properties/${rejectModal}/reject`, { reason: rejectReason });
      setProperties(properties.map((p: any) =>
        p.id === rejectModal ? { ...p, status: 'REJECTED' } : p
      ));
      setRejectModal(null);
      setRejectReason('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  const handleFeature = async (id: string) => {
    setActionLoading(id);
    try {
      await api.put(`/admin/properties/${id}/feature`);
      setProperties(properties.map((p: any) =>
        p.id === id ? { ...p, isFeatured: !p.isFeatured } : p
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle feature');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) return;
    setActionLoading(id);
    try {
      await api.delete(`/admin/properties/${id}`);
      setProperties(properties.filter((p: any) => p.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = properties.filter((p: any) => {
    const matchesTab = activeTab === 'All' || p.status === activeTab;
    const matchesSearch = !search ||
      `${p.title} ${p.city} ${p.landlord?.firstName || ''} ${p.landlord?.lastName || ''}`.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Property Management</h1>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, city, or landlord..."
          className="w-full pl-10 pr-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === 'All'
            ? properties.length
            : properties.filter((p: any) => p.status === tab).length;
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
              {tab === 'All' ? 'All' : statusLabels[tab] || tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Properties Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Building}
          title="No properties found"
          description="No properties match your filter criteria."
        />
      ) : (
        <div className="bg-white rounded-xl border border-border overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Property</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Landlord</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Featured</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Created</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.photos?.[0]?.url || '/placeholder-property.jpg'}
                        alt={p.title}
                        className="w-12 h-10 rounded object-cover flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium text-sm truncate max-w-[200px]">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {p.landlord ? `${p.landlord.firstName} ${p.landlord.lastName}` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>
                      {statusLabels[p.status] || p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleFeature(p.id)}
                      disabled={actionLoading === p.id}
                      className="disabled:opacity-50"
                    >
                      <Star className={cn('h-5 w-5', p.isFeatured ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {p.createdAt ? formatDate(p.createdAt) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {p.status === 'PENDING_APPROVAL' && (
                        <>
                          <button
                            onClick={() => handleApprove(p.id)}
                            disabled={actionLoading === p.id}
                            className="p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50"
                            title="Approve"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setRejectModal(p.id)}
                            disabled={actionLoading === p.id}
                            className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={actionLoading === p.id}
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

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="font-semibold mb-4">Reject Property</h3>
            <p className="text-sm text-muted-foreground mb-3">Provide a reason for rejecting this property.</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="Rejection reason..."
              className="w-full px-3 py-2 border border-input rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setRejectModal(null); setRejectReason(''); }}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || actionLoading !== null}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
