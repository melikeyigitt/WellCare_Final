import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import { drain, pullAll } from './syncEngine';
import { supabase, supabaseConfig } from '../auth/supabaseClient';


const PULL_INTERVAL_MS = 5 * 60 * 1000;

let started = false;
let running = false;
let intervalHandle = null;
let unsubAuth = null;
let unsubNet = null;
let unsubAppState = null;

async function cycle(reason = 'unknown') {
  if (running) return;
  if (supabaseConfig.isPlaceholder) return;
  running = true;
  try {
    const drainResult = await drain();
    const pullResult = await pullAll();
    if (drainResult.pushed || pullResult.pulled) {
      console.log(
        `[SyncRunner] cycle (${reason}): pushed=${drainResult.pushed} pulled=${pullResult.pulled} ` +
        `(checkins=${pullResult.checkins} goals=${pullResult.goals} bookmarks=${pullResult.bookmarks})`
      );
    }
  } catch (e) {
    console.warn('[SyncRunner] cycle failed', e);
  } finally {
    running = false;
  }
}

export function startSyncRunner() {
  if (started) return;
  started = true;

  unsubAuth = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      cycle('auth:' + event);
    }
  })?.data?.subscription;

  unsubNet = NetInfo.addEventListener((state) => {
    if (state.isConnected) cycle('net:online');
  });

  unsubAppState = AppState.addEventListener('change', (s) => {
    if (s === 'active') cycle('appstate:active');
  });

  intervalHandle = setInterval(() => cycle('interval'), PULL_INTERVAL_MS);
  cycle('startup');
}

export function stopSyncRunner() {
  started = false;
  if (intervalHandle) clearInterval(intervalHandle);
  intervalHandle = null;
  try { unsubAuth?.unsubscribe?.(); } catch { }
  try { unsubNet?.(); } catch { }
  try { unsubAppState?.remove?.(); } catch { }
  unsubAuth = unsubNet = unsubAppState = null;
}
