// ============================================================
// src/components/IAQ/IAQCenter.tsx
// Aura.Air Indoor Air Quality (IAQ) & CADR Room Simulator
// ============================================================

import { memo, useState, useMemo, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  calculateRoomVolume,
  calculateRequiredCADR,
  estimatePurificationTime,
} from '@/lib/aqiCompute';
import { WindowSchedule } from './WindowSchedule';
import { DIYHackGrid } from './DIYHackGrid';

export const IAQCenter = memo(function IAQCenter() {
  const { rooms, updateRoom, selectedZone } = useAppContext();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0].roomId);

  const activeRoom = useMemo(() => {
    return rooms.find((r) => r.roomId === selectedRoomId) || rooms[0];
  }, [rooms, selectedRoomId]);

  const roomVolumeM3 = useMemo(() => {
    return calculateRoomVolume(activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters);
  }, [activeRoom.areaSqMeters, activeRoom.ceilingHeightMeters]);

  const requiredCadrM3H = useMemo(() => {
    return calculateRequiredCADR(roomVolumeM3, 4);
  }, [roomVolumeM3]);

  const effectiveAch = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return 0.3;
    return Math.round((activeRoom.purifierCadrM3H / roomVolumeM3) * 10) / 10;
  }, [activeRoom.purifierCadrM3H, roomVolumeM3]);

  const purificationTimeMins = useMemo(() => {
    if (activeRoom.purifierCadrM3H <= 0) return 999;
    return estimatePurificationTime(roomVolumeM3, activeRoom.purifierCadrM3H, 0.8);
  }, [roomVolumeM3, activeRoom.purifierCadrM3H]);

  const cadrDeficit = useMemo(() => {
    return Math.max(0, requiredCadrM3H - activeRoom.purifierCadrM3H);
  }, [requiredCadrM3H, activeRoom.purifierCadrM3H]);

  const handleAreaChange = useCallback(
    (area: number) => {
      updateRoom(activeRoom.roomId, { areaSqMeters: Math.max(4, area) });
    },
    [activeRoom.roomId, updateRoom]
  );

  const handleCadrChange = useCallback(
    (cadr: number) => {
      updateRoom(activeRoom.roomId, {
        purifierCadrM3H: Math.max(0, cadr),
        hasAirPurifier: cadr > 0,
      });
    },
    [activeRoom.roomId, updateRoom]
  );

  return (
    <section aria-label="Indoor Air Quality and Low-Cost Hack Center" className="flex flex-col gap-6 fade-in">
      {/* CADR Calculator & Room Profile */}
      <div className="bg-[#0b1329]/80 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col gap-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                INDOOR CLEAN AIR SANCTUARY
              </span>
              <span className="text-xs text-slate-400">4-ACH Standard Calibrator</span>
            </div>
            <h2 className="text-2xl font-black text-white mt-1.5 flex items-center gap-2">
              <span aria-hidden="true">💨</span> Room CADR & Indoor Air Quality (IAQ) Lab
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              During severe winter inversions, outdoor PM2.5 infiltrates poorly sealed homes. To keep indoor AQI &lt; 50, a room requires at least 4 Air Changes per Hour (ACH). Calculate your room’s Clean Air Delivery Rate (CADR) deficit and test DIY hacks.
            </p>
          </div>
        </div>

        {/* Room Tab Selection */}
        <div className="flex flex-wrap gap-2">
          {rooms.map((room) => {
            const isSelected = room.roomId === selectedRoomId;
            return (
              <button
                key={room.roomId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedRoomId(room.roomId)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow-md shadow-cyan-950/40'
                    : 'bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:border-slate-500'
                }`}
              >
                {room.roomName} ({room.areaSqMeters} m²)
              </button>
            );
          })}
        </div>

        {/* Interactive Sliders & Air Quality Telemetry Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div>
              <label htmlFor="iaq-floor-area-input" className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                <span>Room Floor Area:</span>
                <strong className="text-cyan-300">{activeRoom.areaSqMeters} m² ({Math.round(activeRoom.areaSqMeters * 10.764)} sq ft)</strong>
              </label>
              <input
                id="iaq-floor-area-input"
                aria-label="Floor Area"
                type="range"
                min={5}
                max={80}
                value={activeRoom.areaSqMeters}
                onChange={(e) => handleAreaChange(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="iaq-purifier-cadr-input" className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                <span>Current Air Purifier Clean Air Delivery Rate (CADR):</span>
                <strong className="text-cyan-300">{activeRoom.purifierCadrM3H} m³/h</strong>
              </label>
              <input
                id="iaq-purifier-cadr-input"
                aria-label="Purifier Clean Air Delivery Rate"
                type="range"
                min={0}
                max={700}
                step={20}
                value={activeRoom.purifierCadrM3H}
                onChange={(e) => handleCadrChange(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Tip: Standard DIY Corsi-Rosenthal boxes deliver ~450 m³/h at 1/5th commercial purifier cost.
              </p>
            </div>
          </div>

          {/* Realtime CADR & ACH Diagnostic Output */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Required CADR (4 ACH)
              </span>
              <div className="text-2xl font-black text-white mt-1">
                {requiredCadrM3H} <span className="text-xs text-slate-400">m³/h</span>
              </div>
              <span className="text-[10px] text-cyan-400 mt-2">
                Room Volume: {roomVolumeM3} m³
              </span>
            </div>

            <div
              className={`rounded-2xl p-4 flex flex-col justify-between border ${
                effectiveAch >= 4
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                  : 'bg-amber-950/40 border-amber-500/50 text-amber-200'
              }`}
            >
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">
                Effective Air Changes (ACH)
              </span>
              <div className="text-2xl font-black mt-1">
                {effectiveAch} <span className="text-xs">ACH</span>
              </div>
              <span className="text-[10px] font-semibold mt-2">
                {effectiveAch >= 4 ? '✓ Safe Alveolar Sanctuary' : `⚠️ Deficit: -${cadrDeficit} m³/h`}
              </span>
            </div>

            <div className="col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Estimated 80% Particulate Decay Time
                </span>
                <div className="text-lg font-black text-white mt-0.5">
                  {purificationTimeMins > 180 ? 'Continuous Run Recommended' : `~${purificationTimeMins} minutes`}
                </div>
              </div>
              <span className="text-3xl" aria-hidden="true">⏱️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Atmospheric Window Scheduling & DIY Hack Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WindowSchedule currentAqi={selectedZone.aqi} />
        <DIYHackGrid />
      </div>
    </section>
  );
});
