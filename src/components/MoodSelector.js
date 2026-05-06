import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import {
  EmotionGreat,
  EmotionGood,
  EmotionOkay,
  EmotionLow,
  EmotionVeryLow,
} from './icons/EmotionIcons';

const MOODS = [
  { value: 5, Icon: EmotionGreat, label: "Great", color: "#FFCE5C" },
  { value: 4, Icon: EmotionGood, label: "Good", color: "#9BB068" },
  { value: 3, Icon: EmotionOkay, label: "Okay", color: "#BDA193" },
  { value: 2, Icon: EmotionLow, label: "Low", color: "#FE814B" },
  { value: 1, Icon: EmotionVeryLow, label: "Very Low", color: "#A28FFF" },
];

export default function MoodSelector({ selected, onSelect }) {
  const { colors, spacing } = useTheme();

  return (
    <View style={styles.container}>
      {MOODS.map((item) => {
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
                backgroundColor: isSelected ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.04)',
                borderWidth: isSelected ? 2 : 0,
                borderColor: item.color,
                marginBottom: 8,
              }}
            >
              <item.Icon size={36} />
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
