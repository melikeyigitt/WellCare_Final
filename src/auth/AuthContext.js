import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import * as Linking from 'expo-linking';
import { supabase, supabaseConfig } from './supabaseClient';
import { clearCachedKey } from './crypto';
import { setPreference, getPreference } from '../storage/database';

const MODE_KEY = 'accountMode';
const IMPORT_DECISION_KEY = 'importBridgeDecision';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsImportBridge, setNeedsImportBridge] = useState(false);
  const previousModeRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const storedMode = await getPreference(MODE_KEY);
        if (!mounted) return;
        setMode(storedMode || null);
        previousModeRef.current = storedMode || null;

        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data?.session || null);
      } catch (e) {
        console.warn('[AuthContext] init failed', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession || null);

      if (event === 'SIGNED_IN' && newSession?.user) {
        const wasAnonymous = previousModeRef.current === 'anonymous';
        const importDecision = await getPreference(IMPORT_DECISION_KEY);
        await setPreference(MODE_KEY, 'account');
        previousModeRef.current = 'account';
        setMode('account');
        if (wasAnonymous && importDecision !== 'imported' && importDecision !== 'fresh') {
          setNeedsImportBridge(true);
        }
      }

      if (event === 'SIGNED_OUT') {
        clearCachedKey();
      }
    });
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  const signInWithEmail = useCallback(async (email) => {
    if (supabaseConfig.isPlaceholder) {
      throw new Error('Supabase credentials not configured. Populate .env.local first.');
    }
    const redirectTo = Linking.createURL('/auth/callback');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const chooseAnonymous = useCallback(async () => {
    await setPreference(MODE_KEY, 'anonymous');
    previousModeRef.current = 'anonymous';
    setMode('anonymous');
  }, []);

  const acknowledgeImportBridge = useCallback(async (decision) => {
    await setPreference(IMPORT_DECISION_KEY, decision);
    setNeedsImportBridge(false);
  }, []);

  const value = {
    session,
    user: session?.user || null,
    mode,
    loading,
    isAuthenticated: !!session?.user,
    needsImportBridge,
    signInWithEmail,
    signOut,
    chooseAnonymous,
    acknowledgeImportBridge,
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
