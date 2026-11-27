// ============================================================
// src/components/Auth/AuthModal.tsx
// Aura.Air Family Authentication & Smog Profile Modal
// ============================================================

import { useState, useCallback, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { currentUser, isGuest, familyProfile, login, signup, loginAsGuest, logout, error, clearError } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup' | 'profile'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [familyName, setFamilyName] = useState(familyProfile.familyName);
  const [members, setMembers] = useState(familyProfile.householdMembers);
  const [hasVulnerable, _setHasVulnerable] = useState(familyProfile.hasElderlyOrInfants);
  const [hasAsthma, setHasAsthma] = useState(familyProfile.hasRespiratoryConditions);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      try {
        if (mode === 'signin') {
          await login(email, password);
          onClose();
        } else if (mode === 'signup') {
          await signup(email, password, {
            familyName,
            householdMembers: members,
            hasElderlyOrInfants: hasVulnerable,
            hasRespiratoryConditions: hasAsthma,
            preferredCorridor: 'subterranean',
            primaryAirCleaners: 2,
          });
          onClose();
        }
      } catch {
        // error captured in context
      } finally {
        setIsSubmitting(false);
      }
    },
    [mode, email, password, familyName, members, hasVulnerable, hasAsthma, login, signup, onClose]
  );

  const handleDemoGuest = useCallback(() => {
    loginAsGuest({
      familyName: 'Urban Resident (Demo Mode)',
      householdMembers: 3,
      hasElderlyOrInfants: true,
      hasRespiratoryConditions: true,
    });
    onClose();
  }, [loginAsGuest, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div className="bg-[#0b1222] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl shadow-cyan-950/60 relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={() => {
            clearError();
            onClose();
          }}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
          aria-label="Close dialog"
        >
          ✕
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-2xl shadow-lg shadow-cyan-500/20">
            💨
          </div>
          <div>
            <h2 id="auth-modal-title" className="text-xl font-black text-white">
              {currentUser && !isGuest
                ? 'Household Smog Profile'
                : mode === 'signin'
                  ? 'Sign in to Aura.Air'
                  : 'Register Family Profile'}
            </h2>
            <p className="text-xs text-slate-400">
              Personalized protection against toxic winter particulate stagnation.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {currentUser && !isGuest ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-sm">
              <div className="text-xs text-slate-400">Signed In As:</div>
              <div className="font-bold text-white mt-0.5">{currentUser.email}</div>
              <div className="text-xs text-cyan-400 mt-2 font-semibold">
                Household: {familyProfile.familyName} ({familyProfile.householdMembers} persons)
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={logout}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-all"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold shadow-md shadow-cyan-900/50 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="family@residence.org"
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {mode === 'signup' && (
              <div className="space-y-3 pt-1 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Family / Household Name</label>
                  <input
                    type="text"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Occupants</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={members}
                      onChange={(e) => setMembers(parseInt(e.target.value, 10) || 1)}
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={hasAsthma}
                        onChange={(e) => setHasAsthma(e.target.checked)}
                        className="rounded text-cyan-500 focus:ring-cyan-500"
                      />
                      Asthma / Respiratory
                    </label>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-cyan-950/50 transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? 'Processing…'
                : mode === 'signin'
                  ? 'Sign In to Dashboard'
                  : 'Save & Protect Family'}
            </button>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                }}
                className="text-cyan-400 hover:underline"
              >
                {mode === 'signin' ? "Don't have an account? Sign up" : 'Already registered? Sign in'}
              </button>

              <button
                type="button"
                onClick={handleDemoGuest}
                className="text-emerald-400 hover:underline font-semibold"
              >
                Demo Guest Mode →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
