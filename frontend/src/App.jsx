import { useState, useCallback, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { CookieConsentProvider } from './context/CookieConsentContext';
import { cmsStore } from './services/cmsStore';
import IntroAnimation from './components/common/IntroAnimation';
import ScrollProgress from './components/common/ScrollProgress';
import CustomCursor from './components/common/CustomCursor';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import AdminRoute from './components/admin/AdminRoute';
import HelpChatbot from './components/common/HelpChatbot';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import RequestDemo from './pages/RequestDemo';
import LiveDemoSandbox from './pages/LiveDemoSandbox';
import LegalPolicyPage from './pages/legal/LegalPolicyPage';
import PrivacySettings from './pages/PrivacySettings';
import GuestPrivacyRequest from './pages/GuestPrivacyRequest';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLiveDemos from './pages/admin/AdminLiveDemos';
import AdminSoftware from './pages/admin/AdminSoftware';
import AdminCategories from './pages/admin/AdminCategories';
import AdminHomepage from './pages/admin/AdminHomepage';
import AdminDemoRequests from './pages/admin/AdminDemoRequests';
import AdminLogs from './pages/admin/AdminLogs';
import AdminPrivacy from './pages/admin/AdminPrivacy';

function PublicLayout({ children, showFooter = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#141413]">
      <Navbar />
      <div className="flex-1">{children}</div>
      {showFooter && <Footer />}
      <HelpChatbot />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
        <Route path="/products" element={<PublicLayout><Products /></PublicLayout>} />
        <Route path="/products/:id" element={<PublicLayout><ProductDetails /></PublicLayout>} />
        <Route path="/services" element={<PublicLayout><Services /></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
        <Route path="/login" element={<PublicLayout showFooter={false}><Login /></PublicLayout>} />
        <Route path="/admin/login" element={<PublicLayout showFooter={false}><Login defaultPortal="admin" /></PublicLayout>} />
        <Route path="/register" element={<PublicLayout showFooter={false}><Register /></PublicLayout>} />
        <Route path="/request-demo" element={<PublicLayout><RequestDemo /></PublicLayout>} />
        <Route path="/privacy-policy" element={<PublicLayout><LegalPolicyPage slug="privacy-policy" /></PublicLayout>} />
        <Route path="/terms" element={<PublicLayout><LegalPolicyPage slug="terms" /></PublicLayout>} />
        <Route path="/cookie-policy" element={<PublicLayout><LegalPolicyPage slug="cookie-policy" /></PublicLayout>} />
        <Route path="/data-protection" element={<PublicLayout><LegalPolicyPage slug="data-protection" /></PublicLayout>} />
        <Route path="/disclaimer" element={<PublicLayout><LegalPolicyPage slug="disclaimer" /></PublicLayout>} />
        <Route path="/grievance-redressal" element={<PublicLayout><LegalPolicyPage slug="grievance-redressal" /></PublicLayout>} />
        <Route path="/refund-policy" element={<PublicLayout><LegalPolicyPage slug="refund-policy" /></PublicLayout>} />
        <Route path="/acceptable-use" element={<PublicLayout><LegalPolicyPage slug="acceptable-use" /></PublicLayout>} />
        <Route path="/privacy-settings" element={<PublicLayout><PrivacySettings /></PublicLayout>} />
        <Route path="/privacy-request" element={<PublicLayout><GuestPrivacyRequest /></PublicLayout>} />
        <Route path="/live-demo/:id" element={<LiveDemoSandbox />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="demos" element={<AdminLiveDemos />} />
          <Route path="software" element={<AdminSoftware />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="homepage" element={<AdminHomepage />} />
          <Route path="requests" element={<AdminDemoRequests />} />
          <Route path="privacy" element={<AdminPrivacy />} />
          <Route path="logs" element={<AdminLogs />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    cmsStore.hydrateFromServer();
  }, []);

  return (
    <AuthProvider>
      <CookieConsentProvider>
        <BrowserRouter>
          <ScrollToTop />
          <ScrollProgress />
          <CustomCursor />
          {showIntro && <IntroAnimation onComplete={handleIntroComplete} />}
          <AnimatedRoutes />
          <CookieConsentBanner />
        </BrowserRouter>
      </CookieConsentProvider>
    </AuthProvider>
  );
}
