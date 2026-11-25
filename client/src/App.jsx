import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { FloatingActions } from './components/public/FloatingActions';
import { EnquiryModal } from './components/public/EnquiryModal';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ProductDetailsPage } from './pages/public/ProductDetailsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { AboutContactPage } from './pages/public/AboutContactPage';
import { CustomEnquiryPage } from './pages/public/CustomEnquiryPage';
import { OrderTrackingPage } from './pages/public/OrderTrackingPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsPage } from './pages/public/TermsPage';

// Admin Pages
import { LoginPage } from './pages/admin/LoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ProductsManagerPage } from './pages/admin/ProductsManagerPage';
import { CategoriesManagerPage } from './pages/admin/CategoriesManagerPage';
import { GalleryManagerPage } from './pages/admin/GalleryManagerPage';
import { EnquiriesManagerPage } from './pages/admin/EnquiriesManagerPage';
import { OrdersManagerPage } from './pages/admin/OrdersManagerPage';
import { CustomersManagerPage } from './pages/admin/CustomersManagerPage';
import { PaymentsManagerPage } from './pages/admin/PaymentsManagerPage';
import { InvoicesManagerPage } from './pages/admin/InvoicesManagerPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/admin/login" replace />;
};

export const App = () => {
  const [globalEnquiryOpen, setGlobalEnquiryOpen] = useState(false);

  return (
    <>
      <Routes>
        {/* Public Routes with Navbar and Footer */}
        <Route
          path="/*"
          element={
            <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
              <Navbar onOpenEnquiry={() => setGlobalEnquiryOpen(true)} />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:idOrSlug" element={<ProductDetailsPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/about" element={<AboutContactPage />} />
                  <Route path="/contact" element={<AboutContactPage />} />
                  <Route path="/enquiry" element={<CustomEnquiryPage />} />
                  <Route path="/track-order" element={<OrderTrackingPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <FloatingActions onOpenEnquiry={() => setGlobalEnquiryOpen(true)} />
            </div>
          }
        />

        {/* Admin Login (Public) */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Protected Admin Routes with AdminLayout */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Routes>
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="products" element={<ProductsManagerPage />} />
                  <Route path="categories" element={<CategoriesManagerPage />} />
                  <Route path="gallery" element={<GalleryManagerPage />} />
                  <Route path="enquiries" element={<EnquiriesManagerPage />} />
                  <Route path="orders" element={<OrdersManagerPage />} />
                  <Route path="customers" element={<CustomersManagerPage />} />
                  <Route path="payments" element={<PaymentsManagerPage />} />
                  <Route path="invoices" element={<InvoicesManagerPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Global Quick Enquiry Modal */}
      <EnquiryModal
        isOpen={globalEnquiryOpen}
        onClose={() => setGlobalEnquiryOpen(false)}
      />
    </>
  );
};

export default App;
