import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { MonotoneMobileHealth } from './icons/MonotoneIcons';

export default function StreakBadge({ streak = 0 }) {
  const { colors, borderRadius: br, spacing } = useTheme();

  const getMessage = () => {
    if (streak === 0) return 'Start your journey today';
    if (streak === 1) return 'Great start! Keep going';
    if (streak < 3) return 'Building momentum!';
    if (streak < 7) return 'You\'re on a roll!';
    if (streak < 14) return 'Amazing consistency!';
    if (streak < 30) return 'Incredible dedication!';
    return 'You\'re a wellbeing champion!';
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceAlt,
          borderRadius: br.lg,
          padding: spacing.md,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.iconBg, { backgroundColor: colors.accent }]}>
          <MonotoneMobileHealth size={24} color="#FFF" />
        </View>
        <View style={styles.textCol}>
          <Text style={[styles.streakNum, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {streak} day{streak !== 1 ? 's' : ''}
          </Text>
          <Text style={[styles.msg, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            {getMessage()}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textCol: {
    flex: 1,
  },
  streakNum: {
    fontSize: 18,
  },
  msg: {
    fontSize: 13,
    marginTop: 2,
  },
});
