import * as Linking from 'expo-linking';
import { supabase } from './supabaseClient';

async function handleUrl(url) {
  if (!url) return;
  if (!url.includes('auth/callback')) return;

  try {
    const parsed = Linking.parse(url);
    const code = parsed?.queryParams?.code;
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) console.warn('[magicLinkHandler] exchangeCodeForSession failed', error);
      return;
    }

    if (url.includes('#')) {
      const fragment = url.split('#')[1] || '';
      const params = new URLSearchParams(fragment);
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) console.warn('[magicLinkHandler] setSession failed', error);
      }
    }
  } catch (e) {
    console.warn('[magicLinkHandler] failed to handle URL', e);
  }
}

export function registerMagicLinkHandler() {
  Linking.getInitialURL().then(handleUrl).catch(() => { });
  const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
  return () => sub?.remove?.();
}
