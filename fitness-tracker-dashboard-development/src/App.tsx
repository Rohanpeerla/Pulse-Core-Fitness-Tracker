import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FitnessProvider } from './context/FitnessContext';
import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <span className="text-3xl">💓</span>
          </div>
          <p className="text-cyan-400 text-sm font-medium">Loading PulseCore...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Show onboarding if not completed
  if (!user?.onboardingComplete) {
    return <OnboardingPage />;
  }

  return (
    <FitnessProvider>
      <DashboardPage />
    </FitnessProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
