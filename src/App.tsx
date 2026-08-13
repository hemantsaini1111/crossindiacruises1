import { Routes as RouterRoutes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { BlogProvider } from './context/BlogContext';
import { EventProvider } from './context/EventContext';
import { DestinationProvider } from './context/DestinationProvider';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import EmailConfirmation from './pages/EmailConfirmation';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminLogin from './pages/AdminLogin';
import BlogDetail from './pages/BlogDetail';
import BlogPage from './pages/BlogPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminBlog from './pages/AdminBlog';
import BlogUpload from './pages/BlogUpload';
import BlogEdit from './pages/BlogEdit';
import AdminItinerary from './pages/AdminItinerary';
import ItineraryUpload from './pages/ItineraryUpload';
import ItineraryEdit from './pages/ItineraryEdit';
import EventsPage from './pages/EventsPage';
import EventDetail from './pages/EventDetail';
import DestinationDetail from './pages/DestinationDetail';
import RouteDetail from './pages/RouteDetail';
import AboutPage from './pages/AboutPage';
import AllDestinations from './pages/AllDestinations';
import AllRoutes from './pages/AllRoutes';
import ItineraryDetail from './pages/ItineraryDetail';
import ItineraryReviewPage from './pages/ItineraryReviewPage';
import ItineraryRatingsListPage from './pages/ItineraryRatingsListPage';
import DiscoverItinerariesByPlace from './pages/DiscoverItinerariesByPlace';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Gallery from './pages/Gallery';
import ContactUs from './pages/ContactUs';
import CollaborateWithUs from './pages/CollaborateWithUs';
import MyBookingsPage from './pages/MyBookingsPage';
import PNRLookupPage from './pages/PNRLookupPage';
import ExperienceDiscoveryPage from './pages/ExperienceDiscoveryPage';
import DestinationDiscoveryPage from './pages/DestinationDiscoveryPage';
import OperatorDashboard from './pages/OperatorDashboard';
import MainAdminDashboard from './pages/MainAdminDashboard';

import OperatorManagement from './pages/OperatorManagement';
import AddOperator from './pages/AddOperator';
import BookingPage from './pages/BookingPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import ProfilePage from './pages/ProfilePage';
import AdminAllBookings from './pages/AdminAllBookings';
import AdminBookingDetails from './pages/AdminBookingDetails';
import AdminUsers from './pages/AdminUsers';
import AdminUserDetails from './pages/AdminUserDetails';
import AdminCollaborations from './pages/AdminCollaborations';
import AdminCollaborationDetail from './pages/AdminCollaborationDetail';
import AdminItineraryRatings from './pages/AdminItineraryRatings';
import AdminItineraryReviewDetails from './pages/AdminItineraryReviewDetails';
import AdminReviewInvitations from './pages/AdminReviewInvitations';

import SailPassRegister from './pages/SailPassRegister';
import SailPassWelcome from './pages/SailPassWelcome';
import SailPassDashboard from './pages/SailPassDashboard';
import SailPassRenewal from './pages/SailPassRenewal';
import SailPassTerms from './pages/SailPassTerms';
import SailPassCommunity from './pages/SailPassCommunity';

import AdminLayout from './components/AdminLayout';
import WelcomeModal from './components/WelcomeModal';
import WhatsAppButton from './components/WhatsAppButton';
import './App.css';

// Admin Routes Component
function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <RouterRoutes>
        {/* Admin Login (Public) */}
        <Route path="login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route
          path=""
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <MainAdminDashboard />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="content"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Blog Admin Routes */}
        <Route
          path="blog"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminBlog />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="blog/create"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <BlogUpload />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="blog/edit/:slugOrId"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <BlogEdit />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Itineraries Admin Routes */}
        <Route
          path="itineraries"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminItinerary />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="itineraries/create"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <ItineraryUpload />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="itineraries/edit/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <ItineraryEdit />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Placeholder Admin Routes */}
        <Route
          path="users"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminUsers />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="users/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminUserDetails />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="operators"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <OperatorManagement />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="operators/add"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AddOperator />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="all-bookings"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminAllBookings />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="booking-enquiries"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminAllBookings variant="enquiry" />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="bookings/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminBookingDetails />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="collaborations"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminCollaborations />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="collaborations/:id"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminCollaborationDetail />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="reviews"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminItineraryRatings />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="reviews/:slug"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminItineraryReviewDetails />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
        <Route
          path="review-invitations"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminReviewInvitations />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />
      </RouterRoutes>
    </AdminAuthProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <WelcomeModal />
      <WhatsAppButton />
      <BlogProvider>
        <EventProvider>
          <DestinationProvider>
            <RouterRoutes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/email-confirmation" element={<EmailConfirmation />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/all-river-routes" element={<AllRoutes />} />
              <Route path="/routes" element={<Navigate to="/all-river-routes" replace />} />
              <Route path="/destinations" element={<AllDestinations />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/event/:id" element={<EventDetail />} />
              <Route path="/destination/:id" element={<DestinationDetail />} />
              <Route path="/route/:id" element={<RouteDetail />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/all-itineraries" element={<Navigate to="/browse" replace />} />
              <Route path="/itineraries" element={<Navigate to="/browse" replace />} />
              <Route path="/browse" element={<DiscoverItinerariesByPlace />} />
              <Route path="/discover" element={<ExperienceDiscoveryPage />} />
              <Route path="/explore-destinations" element={<DestinationDiscoveryPage />} />
              <Route path="/operator/dashboard" element={<OperatorDashboard />} />
              <Route path="/itinerary/:id/ratings" element={<ItineraryRatingsListPage />} />
              <Route path="/itinerary/:id/review" element={<ItineraryReviewPage />} />
              <Route path="/itinerary/:id" element={<ItineraryDetail />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/collaborate" element={<CollaborateWithUs />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/pnr-lookup" element={<PNRLookupPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/booking/:id" element={<BookingPage />} />
              <Route path="/booking/confirmation/:id" element={<OrderConfirmationPage />} />

              {/* SailPass Routes */}
              <Route path="/sailpass" element={<Navigate to="/sailpass/community" replace />} />
              <Route path="/sailpass/register" element={<SailPassRegister />} />
              <Route path="/sailpass/welcome" element={<SailPassWelcome />} />
              <Route path="/sailpass/renew" element={<SailPassRenewal />} />
              <Route path="/sailpass/terms" element={<SailPassTerms />} />
              <Route path="/sailpass/community" element={<SailPassCommunity />} />
              <Route path="/dashboard/sailpass" element={<SailPassDashboard />} />

              {/* Admin Routes - Wrapped in AdminAuthProvider */}
              <Route path="/admin/*" element={<AdminRoutes />} />
            </RouterRoutes>
          </DestinationProvider>
        </EventProvider>
      </BlogProvider>
    </AuthProvider>
  );
}

export default App;
