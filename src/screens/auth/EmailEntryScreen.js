import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import WCButton from '../../components/WCButton';
import { ChevronLeft } from 'lucide-react-native';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailEntryScreen({ navigation }) {
  const { colors, spacing, borderRadius: br, typography } = useTheme();
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isValid = EMAIL_RE.test(email.trim());

  const handleSend = async () => {
    if (!isValid || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmail(email);
      navigation.replace('CheckEmail', { email: email.trim().toLowerCase() });
    } catch (e) {
      const message = e?.message || 'Could not send the sign-in link. Try again.';
      setError(message);
      Alert.alert('Sign-in failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <ChevronLeft size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={[styles.body, { paddingHorizontal: spacing.lg }]}>
        <Text style={[typography.h1, { color: colors.text, marginBottom: 8 }]}>
          What's your email?
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.xl }]}>
          We'll email you a one-tap sign-in link. No password to remember.
        </Text>

        <TextInput
          value={email}
          onChangeText={(t) => { setEmail(t); setError(null); }}
          placeholder="you@example.com"
          placeholderTextColor={colors.textLight}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          editable={!submitting}
          style={[
            styles.input,
            {
              borderColor: error ? colors.danger : colors.surfaceAlt,
              backgroundColor: colors.surface,
              color: colors.text,
              borderRadius: br.md,
              fontFamily: 'Inter_400Regular',
            },
          ]}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        {error ? (
          <Text style={[typography.caption, { color: colors.danger, marginTop: 8 }]}>
            {error}
          </Text>
        ) : null}

        <WCButton
          title="Send link"
          onPress={handleSend}
          disabled={!isValid || submitting}
          loading={submitting}
          style={{ marginTop: spacing.lg }}
        />

        <Text style={[typography.caption, { color: colors.textLight, marginTop: spacing.lg, textAlign: 'center' }]}>
          We use your email only to send sign-in links and to identify your account. No marketing, ever.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 20 },
  body: { flex: 1 },
  input: {
    fontSize: 17,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
  },
});
