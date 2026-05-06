import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import WCButton from '../../components/WCButton';

const RESEND_COOLDOWN_SECS = 30;

export default function CheckEmailScreen({ route, navigation }) {
  const { colors, spacing, typography, borderRadius: br } = useTheme();
  const { signInWithEmail, isAuthenticated } = useAuth();
  const email = route?.params?.email || '';
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECS);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigation.replace('MainTabs');
  }, [isAuthenticated, navigation]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || resending || !email) return;
    setResending(true);
    try {
      await signInWithEmail(email);
      setCooldown(RESEND_COOLDOWN_SECS);
    } catch (e) {
      Alert.alert('Resend failed', e?.message || 'Try again in a moment.');
    } finally {
      setResending(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingHorizontal: spacing.lg }]}>
      <View style={[styles.iconCircle, { backgroundColor: colors.primary + '15' }]}>
        <Text style={{ fontSize: 44 }}>✉️</Text>
      </View>

      <Text style={[typography.h1, { color: colors.text, textAlign: 'center', marginBottom: 12 }]}>
        Check your inbox
      </Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg }]}>
        We sent a sign-in link to{'\n'}
        <Text style={{ color: colors.text, fontFamily: 'Inter_600SemiBold' }}>{email}</Text>
      </Text>
      <Text style={[typography.bodySmall, { color: colors.textLight, textAlign: 'center', marginBottom: spacing.xl }]}>
        Open the email on this device and tap the link. We'll bring you straight back here.
      </Text>

      <TouchableOpacity onPress={handleResend} disabled={cooldown > 0 || resending} style={styles.resend}>
        <Text style={[typography.body, { color: cooldown > 0 ? colors.textLight : colors.primary }]}>
          {resending ? 'Resending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend the link'}
        </Text>
      </TouchableOpacity>

      <WCButton
        title="Use a different email"
        variant="ghost"
        onPress={() => navigation.replace('EmailEntry')}
        style={{ marginTop: spacing.md }}
      />

      <Text style={[typography.caption, { color: colors.textLight, textAlign: 'center', marginTop: spacing.xl }]}>
        Can't find the email? Check your spam folder.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  resend: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
});
