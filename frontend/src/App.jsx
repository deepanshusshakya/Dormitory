import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import RoomManagement from './pages/RoomManagement';
import GuestRegistration from './pages/GuestRegistration';
import GuestManagement from './pages/GuestManagement';
import RestaurantDashboard from './pages/RestaurantDashboard';
import ReportsPage from './pages/ReportsPage';
import StaffManagement from './pages/StaffManagement';
import UserDashboard from './pages/UserDashboard';
import GuestPortal from './pages/GuestPortal';

// A dynamic landing redirect component based on user role
const HomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to="/home" replace />;
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>

            {/* Public Guest Registration (simple) */}
            <Route path="/register" element={<GuestRegistration />} />

            {/* Public Guest Self-Service Portal (Premium UI) */}
            <Route path="/portal" element={<GuestPortal />} />

            {/* Session Login */}
            <Route path="/login" element={<Login />} />

            {/* Authenticated Dashboard Panel Wrapper */}
            <Route
              path="/"
              element={
                <ProtectedRoute allowedRoles={['super_admin', 'reception_staff', 'restaurant_staff']}>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<HomeRedirect />} />

              {/* User Dashboard (all roles) */}
              <Route
                path="home"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff', 'restaurant_staff']}>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Dashboard (admin/reception only) */}
              <Route
                path="dashboard"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="rooms"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff']}>
                    <RoomManagement />
                  </ProtectedRoute>
                }
              />

              <Route
                path="checkin"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff']}>
                    <GuestRegistration />
                  </ProtectedRoute>
                }
              />

              <Route
                path="guests"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff']}>
                    <GuestManagement />
                  </ProtectedRoute>
                }
              />

              <Route
                path="restaurant"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'restaurant_staff']}>
                    <RestaurantDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="reports"
                element={
                  <ProtectedRoute allowedRoles={['super_admin', 'reception_staff']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="staff"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <StaffManagement />
                  </ProtectedRoute>
                }
              />

            </Route>

            {/* Catch-all unknown paths redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
