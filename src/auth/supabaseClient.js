import 'react-native-get-random-values';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const isPlaceholder =
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_URL.includes('PLACEHOLDER') ||
  SUPABASE_ANON_KEY.includes('PLACEHOLDER');

if (isPlaceholder) {
  console.warn(
    '[supabaseClient] Using placeholder credentials. Sign-in will fail until .env.local is populated with real Supabase URL + anon key.'
  );
}

const SECURE_VALUE_LIMIT = 2048;

const SecureStoreAdapter = {
  getItem: async (key) => {
    try {
      const v = await SecureStore.getItemAsync(key);
      if (v !== null) return v;
      return AsyncStorage.getItem(key);
    } catch (e) {
      return AsyncStorage.getItem(key);
    }
  },
  setItem: async (key, value) => {
    if (value && value.length > SECURE_VALUE_LIMIT) {
      await AsyncStorage.setItem(key, value);
      return;
    }
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      await AsyncStorage.setItem(key, value);
    }
  },
  removeItem: async (key) => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) { }
    await AsyncStorage.removeItem(key);
  },
};

const storage = Platform.OS === 'web' ? undefined : SecureStoreAdapter;

export const supabase = createClient(SUPABASE_URL || 'https://placeholder.invalid', SUPABASE_ANON_KEY || 'placeholder', {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'implicit',
  },
});

export const supabaseConfig = {
  url: SUPABASE_URL,
  isPlaceholder,
};
