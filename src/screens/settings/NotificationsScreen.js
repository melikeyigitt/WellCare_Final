import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity,
  Platform, Linking, Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ChevronLeft, AlertTriangle, Info, Clock } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import { getPreference, setPreference } from '../../storage/database';
import {
  NOTIF_KEYS, NOTIF_DEFAULTS,
  parseHHMM, formatHHMM, timesFromPrefs,
  getPermissionStatus, requestPermissions,
  scheduleDailyReminders, cancelAllReminders, getScheduledReminders,
} from '../../notifications/notificationService';

function timeToDate(hhmm) {
  const { hour, minute } = parseHHMM(hhmm);
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

export default function NotificationsScreen({ navigation }) {
  const { colors, spacing, borderRadius: br, typography } = useTheme();

  const [enabled, setEnabled] = useState(NOTIF_DEFAULTS.enabled);
  const [frequency, setFrequency] = useState(NOTIF_DEFAULTS.frequency);
  const [morning, setMorning] = useState(NOTIF_DEFAULTS.morning);
  const [evening, setEvening] = useState(NOTIF_DEFAULTS.evening);

  const [permission, setPermission] = useState('undetermined');
  const [showMorning, setShowMorning] = useState(false);
  const [showEvening, setShowEvening] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      const e = await getPreference(NOTIF_KEYS.enabled);
      const f = await getPreference(NOTIF_KEYS.frequency);
      const m = await getPreference(NOTIF_KEYS.morning);
      const ev = await getPreference(NOTIF_KEYS.evening);
      if (e !== null) setEnabled(!!e);
      if (f) setFrequency(f);
      if (m) setMorning(m);
      if (ev) setEvening(ev);
      const p = await getPermissionStatus();
      setPermission(p);
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    const sub = navigation.addListener('focus', async () => {
      const p = await getPermissionStatus();
      setPermission(p);
    });
    return sub;
  }, [navigation]);

  const applySchedule = useCallback(async (next) => {
    try {
      if (next.enabled) {
        await scheduleDailyReminders(timesFromPrefs(next));
      } else {
        await cancelAllReminders();
      }
    } catch (e) {
      console.warn('[NotificationsScreen] schedule failed', e);
      Alert.alert('Could not update reminders', e?.message || 'Try again.');
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applySchedule({ enabled, frequency, morning, evening });
  }, [hydrated, enabled, frequency, morning, evening, applySchedule]);

  const handleToggle = async (val) => {
    if (val) {
      let status = permission;
      if (status === 'undetermined') {
        status = await requestPermissions();
        setPermission(status);
      }
      if (status !== 'granted') {
        await setPreference(NOTIF_KEYS.enabled, false);
        setEnabled(false);
        return;
      }
    }
    setEnabled(val);
    await setPreference(NOTIF_KEYS.enabled, val);
  };

  const handleFrequency = async (next) => {
    setFrequency(next);
    await setPreference(NOTIF_KEYS.frequency, next);
  };

  const handleTimeChange = async (which, event, selected) => {
    if (Platform.OS === 'android') {
      if (which === 'morning') setShowMorning(false);
      else setShowEvening(false);
    }
    if (event?.type === 'dismissed' || !selected) return;
    const hhmm = formatHHMM(selected.getHours(), selected.getMinutes());
    if (which === 'morning') {
      setMorning(hhmm);
      await setPreference(NOTIF_KEYS.morning, hhmm);
    } else {
      setEvening(hhmm);
      await setPreference(NOTIF_KEYS.evening, hhmm);
    }
  };

  const PermissionBanner = () => {
    if (permission === 'granted') return null;
    if (permission === 'denied') {
      return (
        <TouchableOpacity
          onPress={() => Linking.openSettings()}
          style={[styles.banner, { backgroundColor: colors.danger + '15', borderRadius: br.md }]}
        >
          <AlertTriangle size={18} color={colors.danger} style={{ marginRight: 10 }} />
          <Text style={[typography.bodySmall, { color: colors.danger, flex: 1 }]}>
            Notifications are disabled in your device settings. Tap here to open Settings.
          </Text>
        </TouchableOpacity>
      );
    }
    return (
      <View style={[styles.banner, { backgroundColor: colors.primary + '12', borderRadius: br.md }]}>
        <Info size={18} color={colors.primary} style={{ marginRight: 10 }} />
        <Text style={[typography.bodySmall, { color: colors.primary, flex: 1 }]}>
          Tap the toggle below to grant notification permission.
        </Text>
      </View>
    );
  };

  const FrequencyChip = ({ value, label }) => {
    const active = frequency === value;
    return (
      <TouchableOpacity
        onPress={() => handleFrequency(value)}
        style={[
          styles.chip,
          {
            borderRadius: br.full,
            backgroundColor: active ? colors.primary : colors.surfaceAlt,
          },
        ]}
      >
        <Text
          style={[
            typography.button,
            { color: active ? '#FFF' : colors.textSecondary, fontSize: 14 },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const TimeRow = ({ label, time, which, show, setShow }) => (
    <View style={[styles.timeRow, { borderColor: colors.surfaceAlt }]}>
      <View style={[styles.row, { flex: 1 }]}>
        <Clock size={18} color={colors.textSecondary} style={{ marginRight: 12 }} />
        <Text style={[typography.body, { color: colors.text }]}>{label}</Text>
      </View>
      <TouchableOpacity onPress={() => setShow(true)}>
        <View style={[styles.timeChip, { backgroundColor: colors.primary + '15', borderRadius: br.md }]}>
          <Text style={[typography.button, { color: colors.primary }]}>{time}</Text>
        </View>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          mode="time"
          value={timeToDate(time)}
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selected) => handleTimeChange(which, event, selected)}
        />
      )}
    </View>
  );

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
          Notifications
        </Text>

        <PermissionBanner />

        <WCCard>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[typography.h3, { color: colors.text }]}>Daily reminders</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
                A gentle nudge to log your mood and energy.
              </Text>
            </View>
            <Switch
              value={enabled}
              onValueChange={handleToggle}
              trackColor={{ false: colors.textLight, true: colors.primary }}
              thumbColor="#FFF"
              disabled={permission === 'denied' && !enabled}
            />
          </View>
        </WCCard>

        {enabled ? (
          <>
            <WCCard>
              <Text style={[typography.h3, { color: colors.text, marginBottom: 12 }]}>Frequency</Text>
              <View style={styles.chipRow}>
                <FrequencyChip value="once" label="Once a day" />
                <FrequencyChip value="twice" label="Twice a day" />
              </View>
            </WCCard>

            <WCCard>
              <Text style={[typography.h3, { color: colors.text, marginBottom: 12 }]}>Time</Text>
              <TimeRow
                label={frequency === 'twice' ? 'Morning' : 'Reminder'}
                time={morning}
                which="morning"
                show={showMorning}
                setShow={setShowMorning}
              />
              {frequency === 'twice' ? (
                <TimeRow
                  label="Evening"
                  time={evening}
                  which="evening"
                  show={showEvening}
                  setShow={setShowEvening}
                />
              ) : null}
            </WCCard>
          </>
        ) : null}

        <Text style={[typography.caption, { color: colors.textLight, marginTop: spacing.md, textAlign: 'center' }]}>
          Reminders are scheduled locally on this device. They work even when you're offline.
        </Text>

        {__DEV__ ? (
          <TouchableOpacity
            onPress={async () => {
              const r = await getScheduledReminders();
              Alert.alert('Scheduled reminders', JSON.stringify(r, null, 2) || 'none');
            }}
            style={{ marginTop: 12, alignSelf: 'center', padding: 8 }}
          >
            <Text style={[typography.caption, { color: colors.textLight }]}>
              [debug] show scheduled
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    flexWrap: 'wrap',
  },
  timeChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 80,
    alignItems: 'center',
  },
});
