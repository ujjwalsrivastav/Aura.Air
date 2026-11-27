// ============================================================
// src/components/Community/CommunityHub.tsx
// Aura.Air Neighborhood Collective Impact & Community Smog Abatement
// ============================================================

import { memo, useState, useMemo, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { calculateCommunityOffset } from '@/lib/aqiCompute';
import { apiService } from '@/services/apiService';
import { TRANSLATIONS } from '@/lib/constants';
import { PledgeCard } from './PledgeCard';

export const CommunityHub = memo(function CommunityHub() {
  const {
    pledges,
    togglePledge,
    selectedZone,
    language,
  } = useAppContext();

  const [aiAdvisory, setAiAdvisory] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const collectiveMetrics = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of pledges) {
      counts[p.category] = p.currentParticipants;
    }
    return calculateCommunityOffset(counts);
  }, [pledges]);

  const handleGenerateAdvisory = useCallback(async () => {
    setIsGenerating(true);
    try {
      const advisory = await apiService.generateEmergencyAdvisory(selectedZone, language);
      setAiAdvisory(advisory);
    } catch {
      setAiAdvisory(
        `Aura.Air Urgent Notice for ${selectedZone.zoneName}: AQI is ${selectedZone.aqi}. Please activate indoor filtration, seal doors, and assist vulnerable neighbors.`
      );
    } finally {
      setIsGenerating(false);
    }
  }, [selectedZone, language]);

  return (
    <section aria-label="Aura.Air Community Resilience Hub" className="flex flex-col gap-6 fade-in">
      {/* Top Collective Impact KPI Banner */}
      <div className="bg-gradient-to-r from-[#0b1329]/90 via-[#071927]/90 to-[#04141d]/90 border border-cyan-500/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-widest text-cyan-400">
            Collective Neighborhood Resilience Impact
          </span>
          <h2 className="text-2xl font-black text-white mt-1">
            Community Smog Abatement Dashboard
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
            When neighborhoods synchronize emission curbs—eliminating open biomass burning, coordinating electric carpools, and wet-sweeping residential streets—ground-level PM2.5 drops by up to 28%.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-4 text-center min-w-[140px] shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-bold">CO₂ Prevented</span>
            <div className="text-3xl font-black text-emerald-400 mt-1">
              {collectiveMetrics.totalCo2Kg} <span className="text-xs text-slate-400">kg</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-4 text-center min-w-[140px] shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-bold">PM2.5 Averted</span>
            <div className="text-3xl font-black text-cyan-400 mt-1">
              {collectiveMetrics.totalPm25Grams} <span className="text-xs text-slate-400">g</span>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Advisory Generator Bar */}
      <div className="bg-slate-900/70 border border-cyan-900/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>🚨</span> Aura.Air Hyperlocal Inversion Public Notice
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Broadcast an instant, multi-lingual emergency advisory calibrated to {selectedZone.zoneName} (AQI {selectedZone.aqi}).
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAdvisory}
          disabled={isGenerating}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-md shadow-cyan-900/50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {isGenerating ? 'Synthesizing with Gemini…' : 'Generate Community Advisory'}
        </button>
      </div>

      {aiAdvisory && (
        <div className="p-4 rounded-2xl bg-cyan-950/60 border border-cyan-500/50 text-cyan-200 text-xs leading-relaxed animate-in fade-in">
          <strong className="block text-white mb-1">📢 Official Aura.Air Advisory Broadcast:</strong>
          {aiAdvisory}
        </div>
      )}

      {/* Community Pledges Grid */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">
          Neighborhood Pledges & Lifestyle Alternatives
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pledges.map((pledge) => (
            <PledgeCard
              key={pledge.id}
              pledge={pledge}
              onToggle={() => togglePledge(pledge.id)}
              pledgedLabel={t.pledged}
              pledgeNowLabel={t.pledgeNow}
            />
          ))}
        </div>
      </div>
    </section>
  );
});
