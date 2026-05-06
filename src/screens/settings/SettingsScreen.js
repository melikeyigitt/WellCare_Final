import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Share, Platform,
} from 'react-native';
import * as Updates from 'expo-updates';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import { exportAllData, deleteAllData, setPreference } from '../../storage/database';
import { useAuth } from '../../auth/AuthContext';
import { MonotoneTrash, MonotoneMobileHealth } from '../../components/icons/MonotoneIcons';
import { MonotoneCheckRound } from '../../components/icons/MonotoneIcons';
import { Bell, ChevronRight, Lock, Upload, LifeBuoy, Cloud, CloudOff } from 'lucide-react-native';

export default function SettingsScreen({ navigation }) {
  const { colors, spacing, borderRadius: br, palettes: themePalettes, themeName, switchTheme } = useTheme();
  const { mode, user, isAuthenticated } = useAuth();

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const json = JSON.stringify(data, null, 2);
      
      if (Platform.OS === 'web') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `wellcare_export_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ 
          message: json, 
          title: 'WellCare Data Export'
        });
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Export error', 'Could not export data. Please try again.');
    }
  };

  const handleDeleteAll = () => {
    Alert.alert(
      'Careful: Erase Everything?',
      'This will permanently delete ALL your mood history, reflections, goals, and personal preferences from this device.\n\nFollowing Article 17 of UK GDPR (Right to Erasure), this action is final and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Permanently Erase Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAllData();
              Alert.alert(
                'Data Erased', 
                'All personal data has been purged from local storage. The app will now restart.',
                [
                  { 
                    text: 'OK', 
                    onPress: async () => {
                      if (Platform.OS === 'web') {
                        window.location.reload();
                      } else {
                        await Updates.reloadAsync();
                      }
                    } 
                  }
                ]
              );
            } catch (e) {
              Alert.alert('Error', 'Failed to delete data. Please try again.');
            }
          },
        },
      ]
    );
  };

  const SettingRow = ({ icon: Icon, tint, label, right, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[styles.settingRow, { borderColor: colors.surfaceAlt }]}
    >
      <View style={styles.settingLeft}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tint + '33', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
          <Icon size={20} color={tint} />
        </View>
        <Text style={[styles.settingLabel, { color: colors.text, fontFamily: 'Inter_400Regular' }]}>
          {label}
        </Text>
      </View>
      {right || (onPress && <ChevronRight size={18} color={colors.textLight} />)}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
        Settings
      </Text>

      {/* Account */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Account
        </Text>
        {isAuthenticated ? (
          <SettingRow
            icon={Cloud}
            tint={colors.success}
            label={user?.email || 'Signed in'}
            onPress={() => navigation.navigate('Account')}
          />
        ) : (
          <SettingRow
            icon={CloudOff}
            tint={colors.textSecondary}
            label={mode === 'anonymous' ? 'Anonymous — tap to back up' : 'Sign in to back up'}
            onPress={() => navigation.navigate('Account')}
          />
        )}
      </WCCard>

      {/* Theme */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Appearance
        </Text>
        <View style={styles.themeGrid}>
          {Object.entries(themePalettes).map(([key, palette]) => (
            <TouchableOpacity
              key={key}
              onPress={() => switchTheme(key)}
              style={[
                styles.themeCard,
                {
                  borderRadius: br.md,
                  borderWidth: themeName === key ? 2 : 1,
                  borderColor: themeName === key ? palette.primary : colors.surfaceAlt,
                  backgroundColor: palette.background,
                },
              ]}
            >
              <View style={[styles.themeSwatch, { backgroundColor: palette.primary, borderRadius: 8 }]} />
              <Text style={[styles.themeName, { color: palette.text, fontFamily: 'Inter_600SemiBold' }]}>
                {palette.name}
              </Text>
              {themeName === key && (
                <MonotoneCheckRound size={18} color={palette.primary} style={{ marginTop: 4 }} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </WCCard>

      {/* Notifications */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Notifications
        </Text>
        <SettingRow
          icon={Bell}
          tint={colors.primary}
          label="Daily reminders"
          onPress={() => navigation.navigate('Notifications')}
        />
      </WCCard>

      {/* Privacy & Data */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Privacy & Data
        </Text>
        <SettingRow icon={Lock} tint={colors.textSecondary} label="Privacy Policy" onPress={() => navigation.navigate('Privacy')} />
        <SettingRow icon={Upload} tint={colors.primaryDark} label="Export My Data" onPress={handleExport} />
        <SettingRow icon={MonotoneTrash} tint={colors.danger} label="Delete All Data" onPress={handleDeleteAll} />
      </WCCard>

      {/* Support */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Help & Support
        </Text>
        <SettingRow icon={LifeBuoy} tint={colors.warning} label="Urgent Support & Helplines" onPress={() => navigation.navigate('Support')} />
        <SettingRow icon={MonotoneMobileHealth} tint={colors.primary} label="About WellCare" />
      </WCCard>

      {/* Disclaimer */}
      <View style={[styles.disclaimerBox, { backgroundColor: colors.surfaceAlt, borderRadius: br.md }]}>
        <Text style={[styles.disclaimerText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          WellCare is a wellbeing support and self-reflection tool. It is not a substitute for professional medical or psychological care. If you need immediate help, please visit the Support section or contact your local emergency services.
        </Text>
      </View>

      <Text style={[styles.version, { color: colors.textLight, fontFamily: 'Inter_400Regular' }]}>
        WellCare v1.0.0
      </Text>

      {__DEV__ ? (
        <TouchableOpacity
          onPress={async () => {
            await setPreference('onboardingDone', false);
            if (Platform.OS === 'web') window.location.reload();
            else await Updates.reloadAsync();
          }}
          style={{ marginTop: 12, alignSelf: 'center', padding: 8 }}
        >
          <Text style={[styles.version, { color: colors.textLight }]}>
            [debug] Replay onboarding
          </Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  title: { fontSize: 28, marginBottom: 16 },
  sectionTitle: { fontSize: 16, marginBottom: 12 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  themeCard: { width: '47%', padding: 12, alignItems: 'center' },
  themeSwatch: { width: '100%', height: 30, marginBottom: 8 },
  themeName: { fontSize: 13 },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingLabel: { fontSize: 15 },
  disclaimerBox: { padding: 14, marginTop: 8 },
  disclaimerText: { fontSize: 12, lineHeight: 18 },
  version: { textAlign: 'center', marginTop: 16, fontSize: 12 },
});
