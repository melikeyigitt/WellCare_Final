import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { MonotoneMoon, MonotoneSleepZzz, MonotoneSun } from './icons/MonotoneIcons';
import { Zap, Flame } from 'lucide-react-native';

const ENERGIES = [
  { value: 1, Icon: MonotoneMoon, label: 'Drained', color: '#9BB1C9' },
  { value: 2, Icon: MonotoneSleepZzz, label: 'Low', color: '#C8B6E2' },
  { value: 3, Icon: Zap, label: 'Moderate', color: '#8FA68E' },
  { value: 4, Icon: MonotoneSun, label: 'Good', color: '#F4C46B' },
  { value: 5, Icon: Flame, label: 'Energised', color: '#F4A261' },
];

export default function EnergySelector({ selected, onSelect }) {
  const { colors, spacing } = useTheme();

  return (
    <View style={styles.container}>
      {ENERGIES.map((item) => {
        const isSelected = selected === item.value;
        return (
          <TouchableOpacity
            key={item.value}
            onPress={() => onSelect(item.value)}
            activeOpacity={0.7}
            style={styles.option}
          >
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isSelected ? item.color : 'rgba(0,0,0,0.04)',
                borderWidth: isSelected ? 2 : 0,
                borderColor: '#FFF',
                marginBottom: 8,
              }}
            >
              <item.Icon size={24} color={isSelected ? '#FFF' : colors.textLight} />
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: colors.textSecondary,
                  fontFamily: isSelected ? 'Inter_600SemiBold' : 'Inter_400Regular',
                  opacity: isSelected ? 1 : 0.8,
                },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    minHeight: 80,
  },
  label: {
    fontSize: 11,
    textAlign: 'center',
  },
});
