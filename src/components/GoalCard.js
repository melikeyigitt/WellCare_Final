import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function GoalCard({ goal, onToggle, compact }) {
  const { colors, borderRadius: br, spacing } = useTheme();

  return (
    <TouchableOpacity
      onPress={() => onToggle(goal.id, !goal.completed)}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: goal.completed ? colors.success + '18' : colors.surface,
          borderRadius: br.xl,
          padding: compact ? spacing.md : spacing.lg,
          borderWidth: 0,
        },
      ]}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: goal.completed ? colors.success : 'transparent',
              borderColor: goal.completed ? colors.success : colors.textLight,
              borderRadius: 8,
            },
          ]}
        >
          {goal.completed ? <Ionicons name="checkmark" size={16} color="#FFF" /> : null}
        </View>
        <Text
          style={[
            styles.title,
            {
              color: goal.completed ? colors.textSecondary : colors.text,
              textDecorationLine: goal.completed ? 'line-through' : 'none',
              fontFamily: 'Inter_400Regular',
            },
          ]}
        >
          {goal.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 8,
    shadowColor: 'rgba(0,0,0,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 15,
    flex: 1,
  },
});
