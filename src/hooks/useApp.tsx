import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Template } from '../data/templates';
import { getRemainingCredits, canGenerate, consumeCredit, shouldShowWatermark, resetToAnonymous, fetchAndCacheCredits } from '../services/credits';
import { getCurrentUserSync, logout as authLogout, onAuthStateChange, type User } from '../services/auth';

export type AppStep = 'landing' | 'upload' | 'template' | 'generating' | 'results';

interface AppState {
  step: AppStep;
  uploadedFile: File | null;
  uploadPreview: string | null;
  selectedTemplate: Template | null;
  generatedImages: string[];
  error: string | null;
}

interface AppContextValue extends AppState {
  setStep: (step: AppStep) => void;
  setUploadedFile: (file: File, preview: string) => void;
  setSelectedTemplate: (template: Template) => void;
  setGeneratedImages: (images: string[]) => void;
  setError: (error: string | null) => void;
  reset: () => void;
  goBack: () => void;
  remainingCredits: number;
  showWatermark: boolean;
  pricingOpen: boolean;
  setPricingOpen: (open: boolean) => void;
  refreshCredits: () => void;
  tryConsumeCredit: () => boolean;
  // Auth
  user: User | null;
  authOpen: boolean;
  authPrompt: string | undefined;
  setAuthOpen: (open: boolean, prompt?: string) => void;
  handleAuthSuccess: (user: User) => void;
  handleLogout: () => void;
}

const initialState: AppState = {
  step: 'landing',
  uploadedFile: null,
  uploadPreview: null,
  selectedTemplate: null,
  generatedImages: [],
  error: null,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [remainingCredits, setRemainingCredits] = useState(() => getRemainingCredits());
  const [showWatermark, setShowWatermark] = useState(() => shouldShowWatermark());

  // Auth state
  const [user, setUser] = useState<User | null>(() => getCurrentUserSync());
  const [authOpen, setAuthOpenState] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<string | undefined>();

  const refreshCredits = useCallback(() => {
    setRemainingCredits(getRemainingCredits());
    setShowWatermark(shouldShowWatermark());
  }, []);

  const tryConsumeCredit = useCallback((): boolean => {
    if (!canGenerate()) return false;
    const ok = consumeCredit();
    if (ok) refreshCredits();
    return ok;
  }, [refreshCredits]);

  // Listen for Supabase auth state changes (handles OAuth redirect callback)
  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        await fetchAndCacheCredits(authUser.id);
        refreshCredits();
      } else {
        refreshCredits();
      }
    });

    // On mount, if user is already logged in, fetch credits from DB
    const initUser = getCurrentUserSync();
    if (initUser) {
      fetchAndCacheCredits(initUser.id).then(() => refreshCredits());
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshCredits]);

  const setStep = useCallback((step: AppStep) => {
    setState((s) => ({ ...s, step, error: null }));
  }, []);

  const setUploadedFile = useCallback((file: File, preview: string) => {
    setState((s) => ({ ...s, uploadedFile: file, uploadPreview: preview }));
  }, []);

  const setSelectedTemplate = useCallback((template: Template) => {
    setState((s) => ({ ...s, selectedTemplate: template }));
  }, []);

  const setGeneratedImages = useCallback((images: string[]) => {
    setState((s) => ({ ...s, generatedImages: images }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState((s) => ({ ...s, error }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const goBack = useCallback(() => {
    setState((s) => {
      const backMap: Record<AppStep, AppStep> = {
        landing: 'landing',
        upload: 'landing',
        template: 'upload',
        generating: 'template',
        results: 'template',
      };
      return { ...s, step: backMap[s.step], error: null };
    });
  }, []);

  const setAuthOpen = useCallback((open: boolean, prompt?: string) => {
    setAuthOpenState(open);
    setAuthPrompt(prompt);
  }, []);

  const handleAuthSuccess = useCallback(async (loggedInUser: User) => {
    setUser(loggedInUser);
    setAuthOpenState(false);
    setAuthPrompt(undefined);
    // Fetch/create credits in Supabase DB
    await fetchAndCacheCredits(loggedInUser.id);
    refreshCredits();
  }, [refreshCredits]);

  const handleLogout = useCallback(async () => {
    await authLogout();
    setUser(null);
    resetToAnonymous();
    refreshCredits();
    setState(initialState);
  }, [refreshCredits]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        setStep,
        setUploadedFile,
        setSelectedTemplate,
        setGeneratedImages,
        setError,
        reset,
        goBack,
        remainingCredits,
        showWatermark,
        pricingOpen,
        setPricingOpen,
        refreshCredits,
        tryConsumeCredit,
        user,
        authOpen,
        authPrompt,
        setAuthOpen,
        handleAuthSuccess,
        handleLogout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
