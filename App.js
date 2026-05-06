import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { ThemeProvider } from './src/theme/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import { getDatabase, getPreference } from './src/storage/database';
import { AuthProvider } from './src/auth/AuthContext';
import { registerMagicLinkHandler } from './src/auth/magicLinkHandler';
import { startSyncRunner } from './src/sync/SyncRunner';
import ImportBridge from './src/sync/ImportBridge';
import {
  NOTIF_KEYS, NOTIF_DEFAULTS, timesFromPrefs, scheduleDailyReminders,
} from './src/notifications/notificationService';

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold, PlayfairDisplay_700Bold });
  const [dbReady, setDbReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    initApp();
    const unregister = registerMagicLinkHandler();
    startSyncRunner();
    return () => { unregister?.(); };
  }, []);

  const initApp = async () => {
    try {
      await getDatabase();
      const done = await getPreference('onboardingDone');
      setOnboardingDone(!!done);
      setDbReady(true);

      const notifEnabled = await getPreference(NOTIF_KEYS.enabled);
      if (notifEnabled) {
        const frequency = (await getPreference(NOTIF_KEYS.frequency)) || NOTIF_DEFAULTS.frequency;
        const morning = (await getPreference(NOTIF_KEYS.morning)) || NOTIF_DEFAULTS.morning;
        const evening = (await getPreference(NOTIF_KEYS.evening)) || NOTIF_DEFAULTS.evening;
        try {
          await scheduleDailyReminders(timesFromPrefs({ frequency, morning, evening }));
        } catch (e) {
          console.warn('[App] notification reschedule failed', e);
        }
      }
    } catch (e) {
      console.log('Init error', e);
      setDbReady(true);
    }
  };

  if (!fontsLoaded || !dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6C9BCF" />
        <Text style={styles.loadingText}>Loading WellCare...</Text>
      </View>
    );
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        <AppNavigator onboardingDone={onboardingDone} />
        <ImportBridge />
      </ThemeProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F4FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6C9BCF',
  },
});
