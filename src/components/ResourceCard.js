import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function ResourceCard({ resource, isBookmarked, onPress, onBookmark }) {
  const { colors, borderRadius: br, spacing } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: br.lg,
          padding: spacing.md,
          shadowColor: colors.cardShadow,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={2}>
          {resource.title}
        </Text>
        <TouchableOpacity onPress={onBookmark} hitSlop={8}>
          <Ionicons
            name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isBookmarked ? colors.accent : colors.textLight}
          />
        </TouchableOpacity>
      </View>
      <Text style={[styles.summary, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]} numberOfLines={3}>
        {resource.summary}
      </Text>
      <View style={[styles.sourceBadge, { backgroundColor: colors.surfaceAlt, borderRadius: br.sm }]}>
        <Ionicons name="shield-checkmark-outline" size={12} color={colors.primary} />
        <Text style={[styles.sourceText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
          {resource.source}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 8,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  sourceText: {
    fontSize: 11,
  },
});
