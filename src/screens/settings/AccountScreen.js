import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity, Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabaseClient';
import WCCard from '../../components/WCCard';
import WCButton from '../../components/WCButton';
import { getPreference, deleteAllData } from '../../storage/database';
import { ChevronLeft, Mail, LogOut, Trash2, Cloud, Shield } from 'lucide-react-native';

export default function AccountScreen({ navigation }) {
  const { colors, spacing, borderRadius: br, typography } = useTheme();
  const { user, mode, isAuthenticated, signOut } = useAuth();
  const [lastPullAt, setLastPullAt] = useState(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    (async () => {
      const checkinsPull = await getPreference('lastPullAt_daily_checkins');
      setLastPullAt(checkinsPull);
    })();
  }, [isAuthenticated]);

  const handleSignOut = () => {
    Alert.alert(
      'Sign out?',
      'Your local data stays on this device. You can sign back in any time to resume syncing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: async () => {
            setWorking(true);
            try {
              await signOut();
              navigation.goBack();
            } finally {
              setWorking(false);
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete your account?',
      'This permanently removes your account and all data from the WellCare cloud. Local data on this device will also be wiped.\n\nThis cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'Last chance. Tap Delete to permanently destroy your account.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: doDelete },
              ]
            );
          },
        },
      ]
    );
  };

  const doDelete = async () => {
    setWorking(true);
    try {
      const { error } = await supabase.functions.invoke('delete-me');
      if (error) throw error;
      await deleteAllData();
      await supabase.auth.signOut();
      Alert.alert('Account deleted', 'Your account and data have been removed.', [
        {
          text: 'OK',
          onPress: async () => {
            if (Platform.OS === 'web') window.location.reload();
            else await Updates.reloadAsync();
          },
        },
      ]);
    } catch (e) {
      console.warn('[AccountScreen] delete failed', e);
      Alert.alert(
        'Delete failed',
        e?.message ||
          'Could not delete your account. The delete-me Edge Function may not be deployed yet. Try again, or contact support.'
      );
      setWorking(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <ChevronLeft size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.md, paddingHorizontal: 4 }]}>
          Account
        </Text>

        {!isAuthenticated ? (
          <WCCard>
            <Text style={[typography.h3, { color: colors.text, marginBottom: 6 }]}>
              {mode === 'anonymous' ? 'You\'re using WellCare anonymously' : 'You\'re not signed in'}
            </Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary, marginBottom: spacing.md }]}>
              Create an account with an email to back up your check-ins and access them on other devices. We only use your email to send sign-in links.
            </Text>
            <WCButton title="Create an account" onPress={() => navigation.navigate('EmailEntry')} />
          </WCCard>
        ) : (
          <>
            <WCCard>
              <View style={styles.row}>
                <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
                  <Mail size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.caption, { color: colors.textLight }]}>Signed in as</Text>
                  <Text style={[typography.body, { color: colors.text }]} numberOfLines={1}>
                    {user?.email || '—'}
                  </Text>
                </View>
              </View>
              <View style={[styles.row, { marginTop: spacing.md }]}>
                <View style={[styles.iconWrap, { backgroundColor: colors.success + '22' }]}>
                  <Cloud size={18} color={colors.success} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.caption, { color: colors.textLight }]}>Last cloud sync</Text>
                  <Text style={[typography.body, { color: colors.text }]}>
                    {lastPullAt ? new Date(lastPullAt).toLocaleString() : 'Not synced yet'}
                  </Text>
                </View>
              </View>
            </WCCard>

            <WCCard>
              <Text style={[typography.h3, { color: colors.text, marginBottom: 6 }]}>Encryption</Text>
              <View style={[styles.row]}>
                <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
                  <Shield size={18} color={colors.primary} />
                </View>
                <Text style={[typography.bodySmall, { color: colors.textSecondary, flex: 1, lineHeight: 20 }]}>
                  Journal notes and reflection answers are encrypted on this device before being sent to the cloud. Mood, energy, dates and tags are stored unencrypted so charts and insights can work.
                </Text>
              </View>
            </WCCard>

            <WCCard>
              <WCButton
                title="Sign out"
                variant="outline"
                onPress={handleSignOut}
                disabled={working}
              />
              <View style={{ height: 12 }} />
              <TouchableOpacity onPress={handleDelete} disabled={working} style={[styles.dangerBtn, { borderColor: colors.danger }]}>
                <Trash2 size={18} color={colors.danger} />
                <Text style={[typography.button, { color: colors.danger, marginLeft: 8 }]}>Delete account</Text>
              </TouchableOpacity>
              <Text style={[typography.caption, { color: colors.textLight, marginTop: spacing.sm, textAlign: 'center' }]}>
                Deleting removes your account and all cloud data. Local data on this device is also wiped.
              </Text>
            </WCCard>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 32,
    paddingVertical: 12,
    paddingHorizontal: 24,
    minHeight: 48,
  },
});
