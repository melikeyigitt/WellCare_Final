import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import WCButton from '../../components/WCButton';
import { setPreference } from '../../storage/database';
import { MonotoneDocument, MonotoneChart, MonotoneMobileHealth } from '../../components/icons/MonotoneIcons';
import { ChevronRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const slides = [
  {
    icon: MonotoneDocument,
    title: 'Track Your Wellbeing',
    subtitle: 'Log your mood and energy in under a minute. Simple and gentle check-ins designed for daily reflection.',
  },
  {
    icon: MonotoneChart,
    title: 'See Your Progress',
    subtitle: 'Discover healthy patterns, build streaks, and celebrate small wins with private visual insights.',
  },
  {
    icon: MonotoneMobileHealth,
    title: 'Privacy by Design',
    subtitle: 'Your data resides locally on your device. You have the right to export or erase your information at any time.',
  },
];

export default function OnboardingScreen({ navigation }) {
  const { colors, spacing, borderRadius: br } = useTheme();
  const [page, setPage] = useState(0);

  const handleContinue = async () => {
    if (page < slides.length - 1) {
      setPage(page + 1);
    } else {
      await setPreference('onboardingDone', true);
      navigation.replace('AuthChoice');
    }
  };

  const handleSkip = async () => {
    await setPreference('onboardingDone', true);
    navigation.replace('AuthChoice');
  };

  const slide = slides[page];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.skipRow}>
        {page < slides.length - 1 && (
          <TouchableOpacity onPress={handleSkip}>
            <Text style={[styles.skipText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
              Skip
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: colors.primary + '15' },
          ]}
        >
          <slide.icon size={56} color={colors.primary} />
        </View>

        <Text style={[styles.title, { color: colors.text, fontFamily: 'PlayfairDisplay_700Bold' }]}>
          {slide.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {slide.subtitle}
        </Text>
      </View>

      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === page ? colors.primary : colors.textLight,
                width: i === page ? 24 : 8,
                borderRadius: 4,
              },
            ]}
          />
        ))}
      </View>

      <View style={[styles.btns, { paddingHorizontal: spacing.lg }]}>
        <WCButton
          title={page === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleContinue}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 50,
  },
  skipRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    minHeight: 30,
  },
  skipText: {
    fontSize: 15,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 32,
  },
  dot: {
    height: 8,
  },
  btns: {
    paddingBottom: 20,
  },
});
