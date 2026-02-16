import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Header from './Header';
import {
  LayoutDashboard, Building, CalendarDays, DollarSign,
  MessageSquare, User, Heart, ClipboardList, Home,
  Users, BarChart3, Star, ChevronRight, Menu, X
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useState } from 'react';

const guestLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/bookings', icon: ClipboardList, label: 'My Bookings' },
  { to: '/favorites', icon: Heart, label: 'Favorites' },
  { to: '/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const landlordLinks = [
  { to: '/landlord', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/landlord/properties', icon: Building, label: 'Properties' },
  { to: '/landlord/properties/new', icon: Home, label: 'Add Property' },
  { to: '/landlord/calendar', icon: CalendarDays, label: 'Calendar' },
  { to: '/landlord/earnings', icon: DollarSign, label: 'Earnings' },
  { to: '/landlord/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/properties', icon: Building, label: 'Properties' },
  { to: '/admin/bookings', icon: ClipboardList, label: 'Bookings' },
  { to: '/admin/reviews', icon: Star, label: 'Reviews' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
];

const roleLabels: Record<string, string> = {
  GUEST: 'Guest',
  LANDLORD: 'Landlord',
  ADMIN: 'Administrator',
};

export default function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = user?.role === 'ADMIN'
    ? adminLinks
    : user?.role === 'LANDLORD'
    ? landlordLinks
    : guestLinks;

  const SidebarContent = () => (
    <>
      {/* User card */}
      <div className="px-5 py-6 border-b border-border">
        <div className="flex items-center gap-3">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-11 w-11 rounded-xl object-cover" />
          ) : (
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white font-semibold text-sm">
              {getInitials(user?.firstName || '', user?.lastName || '')}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted-foreground">{roleLabels[user?.role || ''] || user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                isActive
                  ? 'bg-primary text-white shadow-md shadow-primary/25'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <Icon className={cn('h-[18px] w-[18px]', isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground')} />
              <span className="flex-1">{link.label}</span>
              {isActive && <ChevronRight className="h-4 w-4 text-white/60" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-border">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        {/* Mobile sidebar toggle */}
        <button
          className="lg:hidden fixed bottom-6 left-6 z-50 p-3 bg-primary text-white rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            'fixed lg:sticky top-16 z-40 h-[calc(100vh-4rem)] w-72 bg-white border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <SidebarContent />
        </aside>

        {/* Main content */}
        <div className="flex-1 bg-slate-50/50 min-h-[calc(100vh-4rem)]">
          <div className="p-5 sm:p-6 lg:p-10 max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}