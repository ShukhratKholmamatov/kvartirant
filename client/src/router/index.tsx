import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public pages
import HomePage from '@/pages/public/HomePage';
import SearchPage from '@/pages/public/SearchPage';
import PropertyDetailPage from '@/pages/public/PropertyDetailPage';
import AboutPage from '@/pages/public/AboutPage';
import ContactPage from '@/pages/public/ContactPage';
import FaqPage from '@/pages/public/FaqPage';

// Auth pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';

// Guest pages
import GuestDashboard from '@/pages/guest/GuestDashboard';
import MyBookingsPage from '@/pages/guest/MyBookingsPage';
import BookingDetailPage from '@/pages/guest/BookingDetailPage';
import FavoritesPage from '@/pages/guest/FavoritesPage';
import ProfilePage from '@/pages/guest/ProfilePage';
import MessagesPage from '@/pages/guest/MessagesPage';

// Landlord pages
import LandlordDashboard from '@/pages/landlord/LandlordDashboard';
import MyPropertiesPage from '@/pages/landlord/MyPropertiesPage';
import AddPropertyPage from '@/pages/landlord/AddPropertyPage';
import PropertyBookingsPage from '@/pages/landlord/PropertyBookingsPage';
import EarningsPage from '@/pages/landlord/EarningsPage';

// Admin pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import UserManagementPage from '@/pages/admin/UserManagementPage';
import PropertyManagementPage from '@/pages/admin/PropertyManagementPage';
import BookingManagementPage from '@/pages/admin/BookingManagementPage';
import ReviewModerationPage from '@/pages/admin/ReviewModerationPage';
import AnalyticsPage from '@/pages/admin/AnalyticsPage';

// Error pages
import NotFoundPage from '@/pages/errors/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'property/:slug', element: <PropertyDetailPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'faq', element: <FaqPage /> },
    ],
  },
  // Auth pages (no layout)
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  // Guest dashboard
  {
    element: (
      <ProtectedRoute roles={['GUEST']}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <GuestDashboard /> },
      { path: '/bookings', element: <MyBookingsPage /> },
      { path: '/bookings/:id', element: <BookingDetailPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
      { path: '/messages', element: <MessagesPage /> },
    ],
  },
  // Profile (any authenticated user)
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/profile', element: <ProfilePage /> },
    ],
  },
  // Landlord dashboard
  {
    element: (
      <ProtectedRoute roles={['LANDLORD']}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/landlord', element: <LandlordDashboard /> },
      { path: '/landlord/properties', element: <MyPropertiesPage /> },
      { path: '/landlord/properties/new', element: <AddPropertyPage /> },
      { path: '/landlord/properties/:id/edit', element: <AddPropertyPage /> },
      { path: '/landlord/properties/:propertyId/bookings', element: <PropertyBookingsPage /> },
      { path: '/landlord/earnings', element: <EarningsPage /> },
      { path: '/landlord/messages', element: <MessagesPage /> },
    ],
  },
  // Admin dashboard
  {
    element: (
      <ProtectedRoute roles={['ADMIN']}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/admin', element: <AdminDashboard /> },
      { path: '/admin/users', element: <UserManagementPage /> },
      { path: '/admin/properties', element: <PropertyManagementPage /> },
      { path: '/admin/bookings', element: <BookingManagementPage /> },
      { path: '/admin/reviews', element: <ReviewModerationPage /> },
      { path: '/admin/analytics', element: <AnalyticsPage /> },
    ],
  },
  // 404
  { path: '*', element: <NotFoundPage /> },
]);
