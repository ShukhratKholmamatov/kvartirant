import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Home, Search, Menu, X, User, LogOut, Building, LayoutDashboard,
  Heart, MessageSquare, ChevronDown, Plus,
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'ADMIN': return '/admin';
      case 'LANDLORD': return '/landlord';
      default: return '/dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <Home className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground">Kvartirant</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link
              to="/search"
              className={cn(
                'flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                location.pathname === '/search'
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Link>
            <Link
              to="/about"
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                location.pathname === '/about'
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              About
            </Link>
            {isAuthenticated && user?.role === 'LANDLORD' && (
              <Link
                to="/landlord/properties/new"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>List Property</span>
              </Link>
            )}
          </nav>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={cn(
                    'flex items-center space-x-2.5 px-3 py-2 rounded-xl border transition-all',
                    userMenuOpen
                      ? 'border-primary/30 bg-primary/5 shadow-sm'
                      : 'border-border hover:border-primary/20 hover:shadow-sm'
                  )}
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-lg object-cover" />
                  ) : (
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white text-sm font-semibold">
                      {getInitials(user?.firstName || '', user?.lastName || '')}
                    </div>
                  )}
                  <div className="text-left">
                    <p className="text-sm font-medium leading-none">{user?.firstName}</p>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">{user?.role?.toLowerCase()}</p>
                  </div>
                  <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', userMenuOpen && 'rotate-180')} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-border/50 py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <div className="py-1.5">
                      <Link to={getDashboardLink()} className="flex items-center space-x-3 px-4 py-2.5 hover:bg-secondary/80 text-sm transition-colors">
                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                        <span>Dashboard</span>
                      </Link>
                      <Link to="/profile" className="flex items-center space-x-3 px-4 py-2.5 hover:bg-secondary/80 text-sm transition-colors">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>Profile</span>
                      </Link>
                      {user?.role === 'GUEST' && (
                        <>
                          <Link to="/bookings" className="flex items-center space-x-3 px-4 py-2.5 hover:bg-secondary/80 text-sm transition-colors">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <span>My Bookings</span>
                          </Link>
                          <Link to="/favorites" className="flex items-center space-x-3 px-4 py-2.5 hover:bg-secondary/80 text-sm transition-colors">
                            <Heart className="h-4 w-4 text-muted-foreground" />
                            <span>Favorites</span>
                          </Link>
                        </>
                      )}
                      <Link to="/messages" className="flex items-center space-x-3 px-4 py-2.5 hover:bg-secondary/80 text-sm transition-colors">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <span>Messages</span>
                      </Link>
                    </div>
                    <div className="border-t border-border pt-1.5">
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-2.5 hover:bg-red-50 text-sm w-full text-left text-destructive transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary rounded-lg transition-colors">
                  Log in
                </Link>
                <Link to="/register" className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-sm hover:shadow-md">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-1">
              <Link to="/search" className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-secondary transition-colors">
                <Search className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Search Properties</span>
              </Link>
              <Link to="/about" className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-secondary transition-colors">
                <Building className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">About</span>
              </Link>
              {isAuthenticated ? (
                <>
                  <hr className="border-border my-2" />
                  <Link to={getDashboardLink()} className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-secondary transition-colors">
                    <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                  <Link to="/profile" className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-secondary transition-colors">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Profile</span>
                  </Link>
                  <hr className="border-border my-2" />
                  <button onClick={handleLogout} className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-red-50 text-left text-destructive transition-colors">
                    <LogOut className="h-5 w-5" />
                    <span className="font-medium">Log out</span>
                  </button>
                </>
              ) : (
                <>
                  <hr className="border-border my-2" />
                  <Link to="/login" className="px-3 py-3 rounded-lg hover:bg-secondary font-medium transition-colors">Log in</Link>
                  <Link to="/register" className="px-3 py-3 rounded-lg bg-primary text-primary-foreground text-center font-medium hover:bg-primary/90 transition-colors">Sign up</Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}