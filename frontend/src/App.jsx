import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import OwnerLayout from './layouts/OwnerLayout';
import TenantLayout from './layouts/TenantLayout';

// Owner Pages
import OwnerDashboard from './pages/owner/Dashboard';
import PropertiesList from './pages/owner/PropertiesList';
import AddProperty from './pages/owner/AddProperty';
import AddUnit from './pages/owner/AddUnit';
import OwnerTenants from './pages/owner/Tenants';
import OwnerPayments from './pages/owner/Payments';
import OwnerPaymentDetails from './pages/owner/PaymentDetails';
import OwnerComplaints from './pages/owner/Complaints';
import OwnerProfile from './pages/owner/Profile';
import OwnerRentHistory from './pages/owner/RentHistory';
import OwnerExitRequests from './pages/owner/ExitRequests';

// Tenant Pages
import TenantDashboard from './pages/tenant/Dashboard';
import TenantPayment from './pages/tenant/Payment';
import TenantHistory from './pages/tenant/History';
import TenantRentHistory from './pages/tenant/RentHistory';
import TenantComplaints from './pages/tenant/Complaints';
import TenantProfile from './pages/tenant/Profile';
import TenantExitRequest from './pages/tenant/ExitRequest';
import TenantRentAgreement from './pages/tenant/RentAgreement';

const App = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-gray-500 text-xl">Loading Application...</div>;

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={user ? <Navigate to={`/${user.role?.toLowerCase()}/dashboard`} replace /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={user ? <Navigate to={`/${user.role?.toLowerCase()}/dashboard`} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={`/${user.role?.toLowerCase()}/dashboard`} replace /> : <Register />} />

        {/* Owner Routes */}
        <Route element={<ProtectedRoute allowedRole="OWNER" />}>
          <Route path="/owner" element={<OwnerLayout />}>
              <Route path="dashboard" element={<OwnerDashboard />} />
              
              <Route path="properties" element={<PropertiesList />} />
              <Route path="properties/add" element={<AddProperty />} />
              <Route path="properties/:propertyId/units/add" element={<AddUnit />} />
              
              <Route path="tenants" element={<OwnerTenants />} />
              <Route path="payments" element={<OwnerPayments />} />
              <Route path="rent-history" element={<OwnerRentHistory />} />
              <Route path="payment-details" element={<OwnerPaymentDetails />} />
              <Route path="complaints" element={<OwnerComplaints />} />
              <Route path="exit-requests" element={<OwnerExitRequests />} />
              <Route path="profile" element={<OwnerProfile />} />
              
              <Route index element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>

        {/* Tenant Routes */}
        <Route element={<ProtectedRoute allowedRole="TENANT" />}>
          <Route path="/tenant" element={<TenantLayout />}>
              <Route path="dashboard" element={<TenantDashboard />} />
              <Route path="payment" element={<TenantPayment />} />
              <Route path="history" element={<TenantHistory />} />
              <Route path="rent-history" element={<TenantRentHistory />} />
              <Route path="complaints" element={<TenantComplaints />} />
              <Route path="exit-request" element={<TenantExitRequest />} />
              <Route path="rent-agreement" element={<TenantRentAgreement />} />
              <Route path="profile" element={<TenantProfile />} />
              
              <Route index element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>
        {/* Fallback 404 Route */}
        <Route path="*" element={
          <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center px-4">
            <h1 className="text-6xl font-extrabold text-primary-600 mb-4">404</h1>
            <p className="text-xl font-bold text-gray-800 mb-2">Page Not Found</p>
            <p className="text-gray-500 mb-6 font-medium">The route you are looking for does not exist or requires authentication.</p>
            <a href="/" className="px-6 py-3 bg-primary-600 text-white font-bold text-sm tracking-wide rounded-xl shadow-lg hover:bg-primary-700 transition">
              Return Home
            </a>
          </div>
        } />
      </Routes>
    </Router>
  );
};


export default App;
