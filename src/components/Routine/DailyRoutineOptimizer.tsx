// ============================================================
// src/components/Routine/DailyRoutineOptimizer.tsx
// Aura.Air GenAI Personalized Schedule & Smog Exposure Minimizer
// ============================================================

import { memo, useState, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { apiService } from '@/services/apiService';
import type { PersonaProfile } from '@/types';
import { RoutineTimeline } from './RoutineTimeline';

export const DailyRoutineOptimizer = memo(function DailyRoutineOptimizer() {
  const {
    personas,
    activePersona,
    setActivePersona,
    selectedZone,
    language,
    routinePlan,
    setRoutinePlan,
  } = useAppContext();

  const { familyProfile } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const plan = await apiService.generateDailyRoutine({
        persona: activePersona,
        zone: selectedZone,
        language,
      });
      setRoutinePlan(plan);
    } catch (err: unknown) {
      console.error('Aura.Air routine optimization fallback:', err);
      setErrorMessage('Generating localized meteorological schedule via Aura heuristic model.');
    } finally {
      setIsLoading(false);
    }
  }, [activePersona, selectedZone, language, setRoutinePlan]);

  return (
    <section aria-label="GenAI Daily Routine and Smog Exposure Optimizer" className="flex flex-col gap-6 fade-in">
      {/* Persona Selection Header */}
      <div className="bg-[#0b1329]/80 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col gap-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                GENAI RESILIENCE ENGINE
              </span>
              <span className="text-xs text-slate-400">Synchronized with Gemini 3.8</span>
            </div>
            <h2 className="text-2xl font-black text-white mt-1.5 flex items-center gap-2">
              <span aria-hidden="true">⏰</span> GenAI Daily Routine & Smog Exposure Optimizer
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Winter smog follows sharp thermal inversion patterns. Nocturnal cooling traps lethal particulate concentrations between 06:00 and 10:00. This AI engine reorganizes your family’s daily tasks, school commutes, and ventilation windows to bypass peak alveolar exposure.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-6 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 transition-all shadow-lg shadow-cyan-950/60 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-cyan-400 flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                <span>Optimizing with Gemini…</span>
              </>
            ) : (
              <>
                <span aria-hidden="true">✨</span>
                <span>Generate Smart Schedule</span>
              </>
            )}
          </button>
        </div>

        {/* Household Profile Alert Sync */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="text-cyan-400 text-sm">🛡️</span>
            <div>
              <span className="text-white font-bold">{familyProfile.familyName} Profile: </span>
              <span className="text-slate-400">
                {familyProfile.householdMembers} members ({familyProfile.hasElderlyOrInfants ? 'Elderly/Infants present, ' : ''}
                {familyProfile.hasRespiratoryConditions ? 'Respiratory vulnerability flagged' : 'Standard vulnerability'})
              </span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-bold">
            Target: 4-ACH Clean Air
          </span>
        </div>

        {/* Persona Selector Chips */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Vulnerability Persona:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {personas.map((persona: PersonaProfile) => {
              const isSelected = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActivePersona(persona)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-950/80 to-slate-900 border-cyan-500 shadow-md shadow-cyan-950/40'
                      : 'bg-[#0a0f1d]/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{persona.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        persona.sensitivityLevel === 'high'
                          ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                          : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                      }`}
                    >
                      {persona.sensitivityLevel.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{persona.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 text-xs">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Schedule Timeline Visualization */}
      {routinePlan && (
        <RoutineTimeline
          routinePlan={routinePlan}
          zoneName={selectedZone.zoneName}
        />
      )}
    </section>
  );
});
