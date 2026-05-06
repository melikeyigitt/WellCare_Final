import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function WCButton({ title, onPress, variant = 'primary', disabled, loading, style }) {
  const { colors, borderRadius: br, typography, spacing } = useTheme();

  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.btn,
        {
          backgroundColor: isPrimary ? colors.primary : isOutline ? 'transparent' : 'transparent',
          borderRadius: br.xl,
          paddingVertical: spacing.sm + 4,
          paddingHorizontal: spacing.lg,
          borderWidth: isOutline ? 1.5 : 0,
          borderColor: isOutline ? colors.primary : 'transparent',
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#FFF' : colors.primary} />
      ) : (
        <Text
          style={[
            typography.button,
            {
              color: isPrimary ? '#FFF' : isGhost ? colors.textSecondary : colors.primary,
              textAlign: 'center',
            },
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
});
