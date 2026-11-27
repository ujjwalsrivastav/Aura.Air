// ============================================================
// src/context/AuthContext.tsx
// Aura.Air Family Account & Cloud Synchronization Context
// Supports Email/Password, Household Profile, & 1-Click Demo Guest
// ============================================================

/* oxlint-disable react/only-export-components, react/set-state-in-effect */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { auth } from '@/services/firebaseClient';

export interface FamilyProfile {
  familyName: string;
  householdMembers: number;
  hasElderlyOrInfants: boolean;
  hasRespiratoryConditions: boolean;
  preferredCorridor: 'transit' | 'subterranean' | 'buffered';
  primaryAirCleaners: number;
}

export interface AuthContextValue {
  currentUser: User | null;
  familyProfile: FamilyProfile;
  isGuest: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, family: FamilyProfile) => Promise<void>;
  loginAsGuest: (customFamily?: Partial<FamilyProfile>) => void;
  logout: () => Promise<void>;
  updateFamilyProfile: (updates: Partial<FamilyProfile>) => void;
  clearError: () => void;
}

const DEFAULT_FAMILY_PROFILE: FamilyProfile = {
  familyName: 'Verma Family Residence',
  householdMembers: 4,
  hasElderlyOrInfants: true,
  hasRespiratoryConditions: true,
  preferredCorridor: 'subterranean',
  primaryAirCleaners: 2,
};

const FAMILY_STORAGE_KEY = 'aura_air_family_profile_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [familyProfile, setFamilyProfile] = useState<FamilyProfile>(() => {
    if (typeof window === 'undefined') return DEFAULT_FAMILY_PROFILE;
    try {
      const saved = localStorage.getItem(FAMILY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_FAMILY_PROFILE;
    } catch {
      return DEFAULT_FAMILY_PROFILE;
    }
  });

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setIsGuest(false);
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, pass: string) => {
    setError(null);
    setIsLoading(true);
    try {
      if (!auth) throw new Error('Firebase Auth unavailable');
      await signInWithEmailAndPassword(auth, email, pass);
      setIsGuest(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed. Please check credentials.';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signup = useCallback(
    async (email: string, pass: string, profile: FamilyProfile) => {
      setError(null);
      setIsLoading(true);
      try {
        if (!auth) throw new Error('Firebase Auth unavailable');
        await createUserWithEmailAndPassword(auth, email, pass);
        setFamilyProfile(profile);
        localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(profile));
        setIsGuest(false);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Sign-up failed.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const loginAsGuest = useCallback((customFamily?: Partial<FamilyProfile>) => {
    const guestProfile: FamilyProfile = {
      ...DEFAULT_FAMILY_PROFILE,
      ...customFamily,
    };
    setFamilyProfile(guestProfile);
    setIsGuest(true);
    localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(guestProfile));
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    if (auth && currentUser) {
      await fbSignOut(auth);
    }
    setCurrentUser(null);
    setIsGuest(true);
  }, [currentUser]);

  const updateFamilyProfile = useCallback((updates: Partial<FamilyProfile>) => {
    setFamilyProfile((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        familyProfile,
        isGuest,
        isLoading,
        error,
        login,
        signup,
        loginAsGuest,
        logout,
        updateFamilyProfile,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
