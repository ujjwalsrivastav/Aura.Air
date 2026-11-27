// ============================================================
// src/App.tsx
// Aura.Air Application Shell & Ambient Layout Orchestrator
// ============================================================

import { memo } from 'react';
import { AppContextProvider, useAppContext } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import { TabId } from '@/types';
import { Header } from '@/components/Navigation/Header';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { AirTelemetryDashboard } from '@/components/Dashboard/AirTelemetryDashboard';
import { DailyRoutineOptimizer } from '@/components/Routine/DailyRoutineOptimizer';
import { TransitPlanner } from '@/components/Transit/TransitPlanner';
import { IAQCenter } from '@/components/IAQ/IAQCenter';
import { CommunityHub } from '@/components/Community/CommunityHub';

const AppShell = memo(function AppShell() {
  const { activeTab, alerts, dismissAlert, accessibilityMode } = useAppContext();

  return (
    <div
      className={`min-h-screen bg-[#060913] text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black ${
        accessibilityMode === 'high-contrast' ? 'contrast-125' : ''
      }`}
    >
      {/* 1. Atmospheric Header with Navigation & Live Barometer */}
      <Header />

      {/* 2. Global Smog Alert Banner */}
      <AlertBanner alerts={alerts} onDismiss={dismissAlert} />

      {/* 3. Primary Semantic Viewport */}
      <main
        id="main-content"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={-1}
        className="max-w-7xl w-full mx-auto px-4 py-6 flex-1 focus:outline-none"
      >
        {activeTab === TabId.Dashboard && <AirTelemetryDashboard />}
        {activeTab === TabId.Routine && <DailyRoutineOptimizer />}
        {activeTab === TabId.Transit && <TransitPlanner />}
        {activeTab === TabId.IAQ && <IAQCenter />}
        {activeTab === TabId.Community && <CommunityHub />}
      </main>

      {/* 4. Atmospheric Footer */}
      <footer
        aria-label="Aura.Air application footer"
        className="border-t border-cyan-950/40 bg-[#04060d]/90 py-6 text-xs text-slate-500 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-cyan-400">Aura.Air</span>
            <span>•</span>
            <span>Urban Winter Smog & Public Health Intelligence</span>
            <span>•</span>
            <span>EPA Breakpoints & CADR 4-ACH Standards</span>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Gemini 3.8 Flash Powered
            </span>
            <span>•</span>
            <span>Firebase Cloud Synchronized</span>
          </div>
        </div>
      </footer>
    </div>
  );
});

export default function App() {
  return (
    <AuthProvider>
      <AppContextProvider>
        <AppShell />
      </AppContextProvider>
    </AuthProvider>
  );
}
