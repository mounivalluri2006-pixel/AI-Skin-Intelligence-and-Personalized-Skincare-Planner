import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { MobileNav } from './components/common/MobileNav';
import { getDashboardPathForRole } from './utils/roles';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { FeaturesPage } from './pages/public/FeaturesPage';
import { KnowledgePage } from './pages/public/KnowledgePage';
import { ChatbotPage } from './pages/public/ChatbotPage';
import { ContactPage } from './pages/public/ContactPage';
import { ChatWidget } from './components/chat/ChatWidget';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { OnboardingWizard } from './pages/onboarding/OnboardingWizard';

// Authenticated App Pages
import { UserDashboard } from './pages/app/UserDashboard';
import { SkinAnalysisPage } from './pages/app/SkinAnalysisPage';
import { PersonalizedRoutinePage } from './pages/app/PersonalizedRoutinePage';
import { WeeklyPlannerPage } from './pages/app/WeeklyPlannerPage';
import { ProductsCatalogPage } from './pages/app/ProductsCatalogPage';
import { ProductComparisonPage } from './pages/app/ProductComparisonPage';
import { IngredientsLibraryPage } from './pages/app/IngredientsLibraryPage';
import { BudgetPlannerPage } from './pages/app/BudgetPlannerPage';
import { ProgressTrackingPage } from './pages/app/ProgressTrackingPage';
import { BeforeAfterPage } from './pages/app/BeforeAfterPage';
import { NotificationCenterPage } from './pages/app/NotificationCenterPage';
import { ReportsPage } from './pages/app/ReportsPage';
import { ProfileSettingsPage } from './pages/app/ProfileSettingsPage';
import { ModernProfilePage } from './pages/app/ModernProfilePage';

// Role Dashboards
import { ConsultantDashboard } from './pages/roles/ConsultantDashboard';
import { DermatologistDashboard } from './pages/roles/DermatologistDashboard';
import { AdminDashboard } from './pages/roles/AdminDashboard';

// Protected Route Wrapper with strict role authorization
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user, isLoading } = useAuth();
  const { error } = useToast();
  const notifiedRef = useRef(false);

  const isUnauthorized = Boolean(user && allowedRoles && !allowedRoles.includes(user.role_name));

  useEffect(() => {
    if (isUnauthorized && !notifiedRef.current) {
      notifiedRef.current = true;
      error('Access denied: you do not have permission to view that dashboard.');
    }
    if (!isUnauthorized) {
      notifiedRef.current = false;
    }
  }, [isUnauthorized, error]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-100">
        <div className="w-8 h-8 rounded-full border-2 border-sage-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isUnauthorized) {
    return <Navigate to={getDashboardPathForRole(user.role_name)} replace />;
  }

  return <>{children}</>;
};

// App Layout Shell
const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const publicPaths = [
    '/',
    '/about',
    '/how-it-works',
    '/features',
    '/knowledge',
    '/chat',
    '/faq',
    '/contact',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/onboarding'
  ];

  const isPublic = publicPaths.includes(location.pathname);
  const showAppSidebar = user && !isPublic;

  return (
    <div className="min-h-screen flex flex-col relative app-page-bg selection:bg-rose-200">
      {/* Soft ambient tint to ensure optimal contrast and readability across cards */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-cream-100/35 backdrop-blur-[1px]" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <div className="flex-1 flex">
          {showAppSidebar && <Sidebar />}

          <main className={`flex-1 ${showAppSidebar ? 'p-4 sm:p-8 max-w-6xl mx-auto w-full' : ''}`}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/chat" element={<ChatbotPage />} />
              <Route path="/faq" element={<Navigate to="/chat" replace />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ForgotPasswordPage />} />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingWizard />
                  </ProtectedRoute>
                }
              />

              {/* Authenticated User & Shared Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skin-analysis"
                element={
                  <ProtectedRoute>
                    <SkinAnalysisPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skin-profile"
                element={<Navigate to="/profile" replace />}
              />
              <Route
                path="/routine"
                element={
                  <ProtectedRoute>
                    <PersonalizedRoutinePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/planner"
                element={
                  <ProtectedRoute>
                    <WeeklyPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products"
                element={
                  <ProtectedRoute>
                    <ProductsCatalogPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products/compare"
                element={
                  <ProtectedRoute>
                    <ProductComparisonPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ingredients"
                element={
                  <ProtectedRoute>
                    <IngredientsLibraryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/budget"
                element={
                  <ProtectedRoute>
                    <BudgetPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <ProgressTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress/before-after"
                element={
                  <ProtectedRoute>
                    <BeforeAfterPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <NotificationCenterPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ModernProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <ProfileSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Role-Specific Dashboards (Admin has full access to all dashboards) */}
              <Route
                path="/consultant"
                element={
                  <ProtectedRoute allowedRoles={['CONSULTANT', 'ADMIN']}>
                    <ConsultantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dermatologist"
                element={
                  <ProtectedRoute allowedRoles={['DERMATOLOGIST', 'ADMIN']}>
                    <DermatologistDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        {user && <MobileNav />}

        {/* Global Floating Chatbot Widget */}
        <ChatWidget />

        {/* Public Footer */}
        {!showAppSidebar && (
          <footer className="bg-white/85 backdrop-blur-md border-t border-cream-300 py-10 text-xs text-charcoal-700/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p>© 2026 AI Skin Intelligence & Personalized Skincare Planner. All rights reserved.</p>
              <div className="flex gap-6 font-semibold text-charcoal-800">
                <a href="/chat" className="hover:text-sage-600">AI Assistant</a>
                <a href="/about" className="hover:text-sage-600">Ethics & Privacy</a>
                <a href="/contact" className="hover:text-sage-600">Contact</a>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <AppLayout />
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
