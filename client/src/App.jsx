import React, { useState } from 'react';
import { SafetyProvider, useSafety } from './context/SafetyContext';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { DemoToolbar } from './components/DemoToolbar';
import { ResetConfirmModal } from './components/ResetConfirmModal';

// Pages
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { MachineControlPage } from './pages/MachineControlPage';
import { SensorMonitoringPage } from './pages/SensorMonitoringPage';
import { AlertsPage } from './pages/AlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';

const AppContent = () => {
  const { user } = useSafety();
  const [activePage, setActivePage] = useState('dashboard');
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // If not authenticated, show professional Login page
  if (!user) {
    return <LoginPage />;
  }

  // Render the selected page view
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage setActivePage={setActivePage} openResetModal={() => setIsResetModalOpen(true)} />;
      case 'monitoring':
        return <LiveMonitoringPage setActivePage={setActivePage} openResetModal={() => setIsResetModalOpen(true)} />;
      case 'control':
        return <MachineControlPage openResetModal={() => setIsResetModalOpen(true)} />;
      case 'sensor':
        return <SensorMonitoringPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <DashboardPage setActivePage={setActivePage} openResetModal={() => setIsResetModalOpen(true)} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-soft-sage)' }}>
      {/* Deep Teal Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Navbar */}
        <TopNavbar activePage={activePage} setIsMobileOpen={setIsMobileOpen} />

        {/* Floating/Sticky Demo Mode Controller */}
        <DemoToolbar />

        {/* Active Page View */}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {renderPage()}
        </main>
      </div>

      {/* ISO-Compliant Manual Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <SafetyProvider>
      <AppContent />
    </SafetyProvider>
  );
}

export default App;
