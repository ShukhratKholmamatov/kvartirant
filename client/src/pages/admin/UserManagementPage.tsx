import { useEffect, useState } from 'react';
import { Users, Search, Shield, Ban, CheckCircle, UserCog } from 'lucide-react';
import api from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

const ROLE_OPTIONS = ['All', 'GUEST', 'LANDLORD', 'ADMIN'] as const;

const roleColors: Record<string, string> = {
  GUEST: 'bg-blue-100 text-blue-700',
  LANDLORD: 'bg-green-100 text-green-700',
  ADMIN: 'bg-purple-100 text-purple-700',
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Role change modal
  const [roleModal, setRoleModal] = useState<{ userId: string; currentRole: string } | null>(null);
  const [newRole, setNewRole] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleBan = async (userId: string, isBanned: boolean) => {
    setActionLoading(userId);
    try {
      await api.put(`/admin/users/${userId}/ban`);
      setUsers(users.map((u: any) =>
        u.id === userId ? { ...u, isBanned: !isBanned } : u
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerify = async (userId: string) => {
    setActionLoading(userId);
    try {
      await api.put(`/admin/users/${userId}/verify`);
      setUsers(users.map((u: any) =>
        u.id === userId ? { ...u, verifiedBadge: true } : u
      ));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async () => {
    if (!roleModal || !newRole) return;
    setActionLoading(roleModal.userId);
    try {
      await api.put(`/admin/users/${roleModal.userId}/role`, { role: newRole });
      setUsers(users.map((u: any) =>
        u.id === roleModal.userId ? { ...u, role: newRole } : u
      ));
      setRoleModal(null);
      setNewRole('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = users.filter((u: any) => {
    const matchesSearch = !search ||
      `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>{r === 'All' ? 'All Roles' : r}</option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="No users match your search criteria."
        />
      ) : (
        <div className="bg-white rounded-xl border border-border overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-border bg-gray-50">
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">User</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Role</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Joined</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u: any) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-sm">{u.firstName} {u.lastName}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${roleColors[u.role] || 'bg-gray-100 text-gray-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.verifiedBadge && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Verified</span>
                      )}
                      {u.isBanned && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Banned</span>
                      )}
                      {!u.verifiedBadge && !u.isBanned && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Active</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {u.createdAt ? formatDate(u.createdAt) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleBan(u.id, u.isBanned)}
                        disabled={actionLoading === u.id}
                        className={cn(
                          'p-1.5 rounded-lg text-xs transition-colors disabled:opacity-50',
                          u.isBanned
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        )}
                        title={u.isBanned ? 'Unban' : 'Ban'}
                      >
                        <Ban className="h-4 w-4" />
                      </button>

                      {!u.verifiedBadge && (
                        <button
                          onClick={() => handleVerify(u.id)}
                          disabled={actionLoading === u.id}
                          className="p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50"
                          title="Verify"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}

                      <button
                        onClick={() => { setRoleModal({ userId: u.id, currentRole: u.role }); setNewRole(u.role); }}
                        disabled={actionLoading === u.id}
                        className="p-1.5 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-50"
                        title="Change Role"
                      >
                        <UserCog className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Role Change Modal */}
      {roleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="font-semibold mb-4">Change User Role</h3>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="GUEST">Guest</option>
              <option value="LANDLORD">Landlord</option>
              <option value="ADMIN">Admin</option>
            </select>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRoleModal(null)}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleRoleChange}
                disabled={actionLoading !== null}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
