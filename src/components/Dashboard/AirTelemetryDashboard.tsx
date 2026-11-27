// ============================================================
// src/components/Dashboard/AirTelemetryDashboard.tsx
// Aura.Air Atmospheric Barometer & Hyperlocal Smog Telemetry
// ============================================================

import { memo } from 'react';
import { useAirAnalytics } from '@/hooks/useAirAnalytics';
import { Sparkline } from '@/components/shared/Sparkline';
import { ZoneCard } from '@/components/shared/ZoneCard';
import { SmogHeatmap } from './SmogHeatmap';

export const AirTelemetryDashboard = memo(function AirTelemetryDashboard() {
  const {
    zones,
    currentZone,
    selectedZoneId,
    setSelectedZoneId,
    aqiCategory,
    aqiColor,
    inversionStatus,
    pollutantBreakdown,
    simulateSmogSpike,
    simulateCleanDispersion,
  } = useAirAnalytics();

  return (
    <section aria-label="Hyperlocal AQI Telemetry Dashboard" className="flex flex-col gap-6 fade-in">
      {/* Hero Atmospheric Vitality & Inversion Barometer */}
      <div className="bg-gradient-to-br from-[#0b1329]/90 via-[#091022]/90 to-[#070b16]/90 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 relative overflow-hidden backdrop-blur-xl shadow-2xl shadow-black/50">
        <div
          className="absolute -right-20 -top-20 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: aqiColor }}
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase font-bold tracking-widest text-cyan-400">
                Atmospheric Monitoring Sector
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
              <span className="text-xs text-slate-300 font-semibold">{currentZone.zoneName}</span>
            </div>

            <div className="flex items-baseline gap-4 mt-2">
              <h1 className="text-6xl font-black tracking-tight" style={{ color: aqiColor }}>
                {currentZone.aqi}
              </h1>
              <div>
                <span className="text-xl font-extrabold text-white block leading-snug">
                  {aqiCategory}
                </span>
                <span className="text-xs text-slate-400">
                  Critical Pollutant: <strong className="text-cyan-300">{currentZone.dominantPollutant}</strong>
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-3 max-w-xl leading-relaxed">
              Real-time multi-pollutant sensing calibrated against EPA breakpoints. Severe winter stagnant air traps particulate matter close to breathing zones.
            </p>
          </div>

          {/* Meteorological & Thermal Inversion Chamber */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="bg-slate-900/80 border border-slate-700/60 rounded-2xl p-4 min-w-[200px] backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Boundary Layer Temp</span>
                <span className="text-sm" aria-hidden="true">🌡️</span>
              </div>
              <div className="text-lg font-black text-white mt-1">
                {currentZone.temperatureC}°C <span className="text-xs text-slate-400 font-normal">/ {currentZone.humidityPercent}% RH</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <span>Wind Dispersion:</span>
                <strong className="text-cyan-300">{currentZone.windSpeedKmh} km/h</strong>
              </div>
            </div>

            <div
              className={`rounded-2xl p-4 min-w-[230px] border transition-all backdrop-blur-md ${
                inversionStatus.isInversion
                  ? 'bg-amber-950/50 border-amber-500/60 text-amber-200'
                  : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider">Thermal Inversion</span>
                <span className="text-sm">{inversionStatus.isInversion ? '⚠️' : '🍃'}</span>
              </div>
              <div className="text-sm font-black mt-1">
                {inversionStatus.isInversion ? 'Smog Trap Active' : 'Optimal Vertical Venting'}
              </div>
              <p className="text-[11px] opacity-80 mt-1 leading-snug">
                {inversionStatus.isInversion
                  ? 'Cold surface air layer is trapping combustion pollutants.'
                  : 'Lapse rate is supporting active upward dispersal.'}
              </p>
            </div>
          </div>
        </div>

        {/* Live Simulation Playground for Resilience Drills */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="text-cyan-400 font-bold">Atmospheric Stress Test:</span>
            <span>Simulate meteorological swings to preview family routines</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={simulateSmogSpike}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-600/40 transition-all cursor-pointer"
            >
              Simulate Winter Smog Spike (+50 AQI)
            </button>
            <button
              type="button"
              onClick={simulateCleanDispersion}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-600/40 transition-all cursor-pointer"
            >
              Simulate Solar Wind Cleansing (-40 AQI)
            </button>
          </div>
        </div>
      </div>

      {/* Pollutant Breakdown Cards */}
      <div className="flex flex-col gap-2">
        <h3 className="sr-only">Pollutant Trend Sparklines</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {pollutantBreakdown.map((item, idx) => (
            <div
              key={`${item.type}-${idx}`}
              className="bg-[#0a0f1d]/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-cyan-500/40 transition-all"
            >
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  {item.type}
                </span>
                <div className="text-2xl font-black text-white mt-1">
                  {item.current} <span className="text-xs text-slate-400 font-medium">{item.unit}</span>
                </div>
              </div>
              <div className="mt-3">
                <Sparkline values={item.history} color={aqiColor} height={28} label={item.type} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Map & Hyperlocal Sector Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SmogHeatmap
            zones={zones}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
          />
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
            Neighborhood Telemetry Hubs
          </h2>
          <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {zones.map((zone) => (
              <ZoneCard
                key={zone.zoneId}
                zone={zone}
                isSelected={zone.zoneId === selectedZoneId}
                onSelect={() => setSelectedZoneId(zone.zoneId)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
