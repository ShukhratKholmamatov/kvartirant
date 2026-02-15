import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Header from './Header';
import {
  LayoutDashboard, Building, CalendarDays, DollarSign,
  MessageSquare, User, Heart, ClipboardList, Home,
  Users, BarChart3, Star, Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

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

export default function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();

  const links = user?.role === 'ADMIN'
    ? adminLinks
    : user?.role === 'LANDLORD'
    ? landlordLinks
    : guestLinks;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-64 flex-col bg-white border-r border-border">
          <nav className="flex-1 px-4 py-6 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <div className="flex-1 bg-gray-50">
          <div className="p-6 lg:p-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
