import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Home, Search, Menu, X, User, LogOut, Building, LayoutDashboard, Heart, MessageSquare, Bell } from 'lucide-react';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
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
    <header className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Home className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">Kvartirant</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/search" className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors">
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Link>

            {isAuthenticated && user?.role === 'LANDLORD' && (
              <Link to="/landlord/properties/new" className="text-muted-foreground hover:text-foreground transition-colors">
                List Property
              </Link>
            )}
          </nav>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
                      {user?.firstName?.charAt(0)}
                    </div>
                  )}
                  <span className="text-sm font-medium">{user?.firstName}</span>
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-border py-2 z-50">
                      <Link
                        to={getDashboardLink()}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                      {user?.role === 'GUEST' && (
                        <>
                          <Link to="/bookings" className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm" onClick={() => setUserMenuOpen(false)}>
                            <Building className="h-4 w-4" />
                            <span>My Bookings</span>
                          </Link>
                          <Link to="/favorites" className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm" onClick={() => setUserMenuOpen(false)}>
                            <Heart className="h-4 w-4" />
                            <span>Favorites</span>
                          </Link>
                        </>
                      )}
                      <Link to="/messages" className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm" onClick={() => setUserMenuOpen(false)}>
                        <MessageSquare className="h-4 w-4" />
                        <span>Messages</span>
                      </Link>
                      <hr className="my-2 border-border" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-secondary text-sm w-full text-left text-destructive"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary rounded-lg transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-secondary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-2">
              <Link to="/search" className="px-3 py-2 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(false)}>
                Search Properties
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to={getDashboardLink()} className="px-3 py-2 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(false)}>
                    Dashboard
                  </Link>
                  <Link to="/profile" className="px-3 py-2 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(false)}>
                    Profile
                  </Link>
                  <Link to="/messages" className="px-3 py-2 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(false)}>
                    Messages
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-lg hover:bg-secondary text-left text-destructive"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-3 py-2 rounded-lg hover:bg-secondary" onClick={() => setMobileMenuOpen(false)}>
                    Log in
                  </Link>
                  <Link to="/register" className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-center" onClick={() => setMobileMenuOpen(false)}>
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
