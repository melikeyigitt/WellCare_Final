import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import WCButton from '../../components/WCButton';
import { setPreference } from '../../storage/database';
import { MonotoneMobileHealth } from '../../components/icons/MonotoneIcons';

export default function AuthChoiceScreen({ navigation }) {
  const { colors, spacing, borderRadius: br, typography } = useTheme();
  const { chooseAnonymous } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleAccount = () => {
    navigation.navigate('EmailEntry');
  };

  const handleAnonymous = async () => {
    setBusy(true);
    try {
      await chooseAnonymous();
      await setPreference('onboardingDone', true);
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (e) {
      console.warn('[AuthChoice] handleAnonymous failed', e);
      Alert.alert('Could not continue', e?.message || 'Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingHorizontal: spacing.lg }]}>
      <View style={styles.iconWrap}>
        <View style={[styles.iconCircle, { backgroundColor: colors.primary + '15' }]}>
          <MonotoneMobileHealth size={56} color={colors.primary} />
        </View>
      </View>

      <Text style={[typography.h1, { color: colors.text, textAlign: 'center', marginBottom: 12 }]}>
        How would you like to use WellCare?
      </Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl }]}>
        You can change this any time from Settings.
      </Text>

      <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: br.lg, shadowColor: colors.cardShadow }]}>
        <Text style={[typography.h3, { color: colors.text, marginBottom: 6 }]}>Create an account</Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary, marginBottom: spacing.md }]}>
          Back up your check-ins and use WellCare across devices. Sign in with a magic link sent to your email — no password required.
        </Text>
        <WCButton title="Create account" onPress={handleAccount} disabled={busy} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: br.lg, shadowColor: colors.cardShadow }]}>
        <Text style={[typography.h3, { color: colors.text, marginBottom: 6 }]}>Continue anonymously</Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary, marginBottom: spacing.md }]}>
          Your entries stay on this device only. Nothing is sent to a server. You can create an account later to back up.
        </Text>
        <WCButton
          title={busy ? '' : 'Continue anonymously'}
          variant="outline"
          onPress={handleAnonymous}
          disabled={busy}
        />
        {busy ? <ActivityIndicator color={colors.primary} style={{ marginTop: 8 }} /> : null}
      </View>

      <Text style={[typography.caption, { color: colors.textLight, textAlign: 'center', marginTop: spacing.lg }]}>
        WellCare is for self-reflection and is not a substitute for professional care.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingBottom: 40,
  },
  iconWrap: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
});
