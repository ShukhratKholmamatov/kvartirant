import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, Plus, Star, Calendar, MapPin, Eye, ClipboardList } from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

const STATUS_TABS = ['All', 'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED'] as const;

const statusColors: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  SUSPENDED: 'bg-orange-50 text-orange-700 border-orange-200',
};

const statusLabels: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  SUSPENDED: 'Suspended',
};

export default function MyPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('All');

  useEffect(() => {
    api.get('/properties/my/list')
      .then((res) => setProperties(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = activeTab === 'All'
    ? properties
    : properties.filter((p: any) => p.status === activeTab);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Properties</h1>
          <p className="text-muted-foreground text-sm mt-1">{properties.length} total properties</p>
        </div>
        <Link
          to="/landlord/properties/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all text-sm font-semibold shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/25"
        >
          <Plus className="h-4 w-4" />
          Add Property
        </Link>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === 'All'
            ? properties.length
            : properties.filter((p: any) => p.status === tab).length;
          if (tab !== 'All' && count === 0) return null;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all',
                activeTab === tab
                  ? 'bg-primary text-white shadow-md shadow-primary/25'
                  : 'bg-white border border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
              )}
            >
              {tab === 'All' ? 'All' : statusLabels[tab] || tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Properties Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Building}
          title="No properties found"
          description={activeTab === 'All' ? 'You have not listed any properties yet.' : `No ${(statusLabels[activeTab] || activeTab).toLowerCase()} properties.`}
          action={
            <Link
              to="/landlord/properties/new"
              className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Add Your First Property
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((property: any) => {
            const photo = property.photos?.[0]?.url || '/placeholder-property.jpg';
            return (
              <div
                key={property.id}
                className="bg-white rounded-2xl border border-border/60 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={photo}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${statusColors[property.status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                      {statusLabels[property.status] || property.status}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-5">
                  <h3 className="font-semibold text-sm mb-1.5 line-clamp-1">
                    {property.title}
                  </h3>

                  <div className="flex items-center text-xs text-muted-foreground mb-3">
                    <MapPin className="h-3 w-3 mr-1" />
                    {property.city}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    {property.averageRating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        <span className="font-medium">{property.averageRating.toFixed(1)}</span>
                        <span>({property.totalReviews || 0})</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{property._count?.bookings || 0} bookings</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {property.slug && (
                      <Link
                        to={`/property/${property.slug}`}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 text-foreground rounded-xl text-xs font-medium hover:bg-slate-100 transition-colors border border-border/40"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    )}
                    <Link
                      to={`/landlord/properties/${property.id}/bookings`}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-primary text-white rounded-xl text-xs font-medium hover:bg-primary/90 transition-colors"
                    >
                      <ClipboardList className="h-3.5 w-3.5" />
                      Bookings
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}