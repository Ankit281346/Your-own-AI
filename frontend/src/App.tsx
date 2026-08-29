import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppHeader } from './components/layout/AppHeader';
import { Sidebar } from './components/layout/Sidebar';
import { StatusBar } from './components/layout/StatusBar';
import { ToastContainer } from './components/common/ToastContainer';

// Page Views
import { DashboardPage } from './pages/DashboardPage';
import { VectorsPage } from './pages/VectorsPage';
import { HnswInspectorPage } from './pages/HnswInspectorPage';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { KnowledgeBasePage } from './pages/KnowledgeBasePage';
import { RagStudioPage } from './pages/RagStudioPage';
import { SystemHealthPage } from './pages/SystemHealthPage';

const AppContent: React.FC = () => {
  const { activeTab } = useApp();

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'vectors':
        return <VectorsPage />;
      case 'hnsw':
        return <HnswInspectorPage />;
      case 'benchmark':
        return <BenchmarkPage />;
      case 'knowledge':
        return <KnowledgeBasePage />;
      case 'rag':
        return <RagStudioPage />;
      case 'health':
        return <SystemHealthPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-dark-950 text-slate-100">
      {/* Top Application Header */}
      <AppHeader />

      {/* Main Workspace with Sidebar & Dynamic Page Content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <Sidebar />

        {/* Dynamic Page Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-dark-950/60 relative">
          {/* Subtle ambient lighting backdrop */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-96 h-96 bg-brand-violet/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto">
            {renderActivePage()}
          </div>
        </main>
      </div>

      {/* Bottom Telemetry Status Bar */}
      <StatusBar />

      {/* Global Toast Alerts */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
