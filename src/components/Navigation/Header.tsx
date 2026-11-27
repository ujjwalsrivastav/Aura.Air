// ============================================================
// src/components/Navigation/Header.tsx
// Aura.Air Atmospheric Navigation Bar with Live Barometer & Auth
// ============================================================

import { memo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { TabId, Language, AccessibilityMode } from '@/types';
import { TRANSLATIONS } from '@/lib/constants';
import { getAQIColor } from '@/lib/aqiCompute';
import { AuthModal } from '@/components/Auth/AuthModal';

export const Header = memo(function Header() {
  const {
    activeTab,
    setActiveTab,
    selectedZone,
    language,
    setLanguage,
    accessibilityMode,
    setAccessibilityMode,
  } = useAppContext();

  const { currentUser, isGuest, familyProfile } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const aqiColor = getAQIColor(selectedZone.aqi);

  const tabs = [
    { id: TabId.Dashboard, label: t.tabDashboard || 'Atmosphere Telemetry', icon: '📡' },
    { id: TabId.Routine, label: t.tabRoutine || 'GenAI Routine Planner', icon: '⏰' },
    { id: TabId.Transit, label: t.tabTransit || 'Clean Commute Corridors', icon: '🚇' },
    { id: TabId.IAQ, label: t.tabIAQ || 'Indoor Air & DIY Hacks', icon: '🌿' },
    { id: TabId.Community, label: t.tabCommunity || 'Community Collective', icon: '🤝' },
  ];

  return (
    <>
      <header
        aria-label="Aura.Air application header"
        className="sticky top-0 z-40 bg-[#070b16]/90 backdrop-blur-xl border-b border-cyan-900/30 shadow-lg shadow-black/40"
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo & Atmospheric Vitality */}
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer" onClick={() => setActiveTab(TabId.Dashboard)}>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-500 to-emerald-600 flex items-center justify-center text-xl shadow-lg shadow-cyan-500/25 transition-transform group-hover:scale-105">
                💨
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500 border-2 border-[#070b16]" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-white tracking-tight bg-gradient-to-r from-white via-cyan-100 to-teal-200 bg-clip-text text-transparent">
                  Aura<span className="text-cyan-400">.</span>Air
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" aria-hidden="true" />
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {t.appSubtitle || 'GenAI Winter Smog & Urban Resilience Assistant'}
              </p>
            </div>
          </div>

          {/* Controls: Zone Telemetry Badge, Household Profile, Language, A11y */}
          <div className="flex items-center gap-2.5">
            {/* Live Hyperlocal Micro-Ticker */}
            <div
              className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl border bg-slate-900/90 text-xs backdrop-blur-sm"
              style={{ borderColor: `${aqiColor}60` }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: aqiColor }} />
              <span className="text-slate-300 font-medium">{selectedZone.zoneName}:</span>
              <span className="font-black text-white" style={{ color: aqiColor }}>
                AQI {selectedZone.aqi}
              </span>
              {selectedZone.inversionRisk && (
                <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  INVERSION
                </span>
              )}
            </div>

            {/* Household / Auth Button */}
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-950/60 to-slate-900 border border-cyan-500/40 text-cyan-200 hover:border-cyan-400 transition-all shadow-sm"
              title="Configure household vulnerability profile"
            >
              <span className="text-sm">🏡</span>
              <span className="hidden md:inline max-w-[120px] truncate">
                {currentUser && !isGuest ? familyProfile.familyName : 'Family Profile'}
              </span>
              {currentUser && !isGuest ? (
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              ) : (
                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300">
                  Guest
                </span>
              )}
            </button>

            {/* Language Selector */}
            <div className="flex items-center bg-slate-900/90 rounded-xl px-2 py-1 border border-slate-700/60 text-xs">
              <label htmlFor="language-select" className="sr-only">
                Language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
              >
                <option value={Language.English} className="bg-slate-900 text-white">EN</option>
                <option value={Language.Hindi} className="bg-slate-900 text-white">HI (हिन्दी)</option>
                <option value={Language.Arabic} className="bg-slate-900 text-white">AR (العربية)</option>
                <option value={Language.Spanish} className="bg-slate-900 text-white">ES</option>
              </select>
            </div>

            {/* Accessibility Selector */}
            <div className="flex items-center bg-slate-900/90 rounded-xl px-2 py-1 border border-slate-700/60 text-xs">
              <label htmlFor="a11y-select" className="sr-only">
                Accessibility
              </label>
              <select
                id="a11y-select"
                value={accessibilityMode}
                onChange={(e) => setAccessibilityMode(e.target.value as AccessibilityMode)}
                className="bg-transparent text-slate-300 font-medium focus:outline-none cursor-pointer"
              >
                <option value={AccessibilityMode.Standard} className="bg-slate-900 text-white">Standard</option>
                <option value={AccessibilityMode.HighContrast} className="bg-slate-900 text-white">High Contrast</option>
                <option value={AccessibilityMode.ScreenReader} className="bg-slate-900 text-white">Screen Reader</option>
                <option value={AccessibilityMode.ReducedMotion} className="bg-slate-900 text-white">Reduced Motion</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <nav
          aria-label="Aura.Air Primary Navigation"
          className="max-w-7xl mx-auto px-4 flex gap-1 sm:gap-2 overflow-x-auto no-scrollbar border-t border-slate-800/60 pt-1 pb-1.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/20 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-950/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Auth Modal Portal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
});
