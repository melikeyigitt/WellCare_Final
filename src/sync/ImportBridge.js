import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import WCButton from '../components/WCButton';
import { getAllCheckIns, getAllGoals, getBookmarks, deleteAllData } from '../storage/database';
import { importLocalToRemote, drain } from './syncEngine';

export default function ImportBridge() {
  const { needsImportBridge, acknowledgeImportBridge } = useAuth();
  const { colors, spacing, borderRadius: br, typography } = useTheme();

  const [counts, setCounts] = useState({ checkins: 0, goals: 0, bookmarks: 0 });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!needsImportBridge) return;
    (async () => {
      try {
        const [c, g, b] = await Promise.all([getAllCheckIns(), getAllGoals(), getBookmarks()]);
        setCounts({ checkins: (c || []).length, goals: (g || []).length, bookmarks: (b || []).length });
      } catch {
        setCounts({ checkins: 0, goals: 0, bookmarks: 0 });
      }
    })();
  }, [needsImportBridge]);

  if (!needsImportBridge) return null;

  const total = counts.checkins + counts.goals + counts.bookmarks;

  const handleImport = async () => {
    setBusy(true);
    setStatus('Importing your entries…');
    try {
      const { imported } = await importLocalToRemote();
      setStatus(`Queued ${imported} items. Pushing to your account…`);
      await drain();
      await acknowledgeImportBridge('imported');
    } catch (e) {
      console.warn('[ImportBridge] import failed', e);
      setStatus('Import failed. Your local data is unchanged. Try again from Settings.');
      setTimeout(() => acknowledgeImportBridge('later'), 2500);
    } finally {
      setBusy(false);
    }
  };

  const handleStartFresh = async () => {
    setBusy(true);
    setStatus('Clearing local data…');
    try {
      await deleteAllData();
      await acknowledgeImportBridge('fresh');
    } catch (e) {
      console.warn('[ImportBridge] wipe failed', e);
      setStatus('Could not clear data. Try again from Settings.');
      setTimeout(() => acknowledgeImportBridge('later'), 2500);
    } finally {
      setBusy(false);
    }
  };

  const handleLater = () => acknowledgeImportBridge('later');

  return (
    <Modal animationType="fade" transparent visible onRequestClose={handleLater}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: br.lg }]}>
          <Text style={[typography.h2, { color: colors.text, marginBottom: 8 }]}>
            You have local entries
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>
            {total > 0
              ? `Found ${counts.checkins} check-in${counts.checkins === 1 ? '' : 's'}, ${counts.goals} goal${counts.goals === 1 ? '' : 's'}, and ${counts.bookmarks} bookmark${counts.bookmarks === 1 ? '' : 's'} on this device.`
              : 'You haven’t logged any entries yet on this device.'}
          </Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
            Would you like to back them up to your new account?
          </Text>

          {status ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
              {busy ? <ActivityIndicator color={colors.primary} style={{ marginRight: 8 }} /> : null}
              <Text style={[typography.bodySmall, { color: colors.textSecondary, flex: 1 }]}>{status}</Text>
            </View>
          ) : null}

          <WCButton
            title={busy ? '' : 'Yes, import them'}
            onPress={handleImport}
            disabled={busy || total === 0}
            loading={busy && status?.startsWith('Importing')}
          />
          <WCButton
            title="Start fresh"
            variant="outline"
            onPress={handleStartFresh}
            disabled={busy}
            style={{ marginTop: 10 }}
          />
          <WCButton
            title="Decide later"
            variant="ghost"
            onPress={handleLater}
            disabled={busy}
            style={{ marginTop: 4 }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    padding: 24,
  },
});
