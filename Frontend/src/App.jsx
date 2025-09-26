import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { AnimatePresence } from 'framer-motion'

// Public Pages
import Home from './pages/public/Home'
import Login from './pages/public/Login'
import Signup from './pages/public/Signup'
import ForgotPassword from './pages/public/ForgotPassword'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import Reports from './pages/admin/Reports'

// Store Pages
import StoreDashboard from './pages/store/StoreDashboard'
import Quotations from './pages/store/Quotations'
import Stock from './pages/store/Stock'
import StoreProfile from './pages/store/StoreProfile'

// Retailer Pages
import RetailerDashboard from './pages/retailer/RetailerDashboard'
import QuotationList from './pages/retailer/QuotationList'
import QuotationResponse from './pages/retailer/QuotationResponse'
import RetailerProfile from './pages/retailer/RetailerProfile'

// Components
import ProtectedRoute from './components/common/ProtectedRoute'
import Layout from './components/common/Layout'

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth)
  
  // Get the correct user type from the user object
  const getUserDashboardPath = () => {
    if (!user || !user.UserType) return '/'
    
    const userType = user.UserType.type_name
    switch (userType) {
      case 'admin':
        return '/admin'
      case 'store':
        return '/store'
      case 'retailer':
        return '/retailer'
      default:
        return '/'
    }
  }

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={
          isAuthenticated ? <Navigate to={getUserDashboardPath()} replace /> : <Home />
        } />
        <Route path="/login" element={
          isAuthenticated ? <Navigate to={getUserDashboardPath()} replace /> : <Login />
        } />
        <Route path="/signup" element={
          isAuthenticated ? <Navigate to={getUserDashboardPath()} replace /> : <Signup />
        } />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        {/* Store Routes */}
        <Route path="/store" element={
          <ProtectedRoute allowedRoles={['store']}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<StoreDashboard />} />
          <Route path="quotations" element={<Quotations />} />
          <Route path="stock" element={<Stock />} />
          <Route path="profile" element={<StoreProfile />} />
        </Route>

        {/* Retailer Routes */}
        <Route path="/retailer" element={
          <ProtectedRoute allowedRoles={['retailer']}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<RetailerDashboard />} />
          <Route path="quotations" element={<QuotationList />} />
          <Route path="quotations/:id/respond" element={<QuotationResponse />} />
          <Route path="profile" element={<RetailerProfile />} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default App