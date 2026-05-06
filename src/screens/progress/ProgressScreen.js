import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import { getCheckIns, getStreak } from '../../storage/database';
import { getDateRange, getDayOfWeek, formatDisplayDate } from '../../utils/dateHelpers';
import { MOOD_OPTIONS, ENERGY_OPTIONS } from '../../constants/resources';
import {
  EmotionGreat,
  EmotionGood,
  EmotionOkay,
  EmotionLow,
  EmotionVeryLow,
  MOOD_EMOTION_MAP,
} from '../../components/icons/EmotionIcons';
import { MonotoneMoon, MonotoneSleepZzz, MonotoneSun } from '../../components/icons/MonotoneIcons';
import { Zap, Flame, Heart } from 'lucide-react-native';

const ENERGY_ICONS = {
  5: Flame,
  4: MonotoneSun,
  3: Zap,
  2: MonotoneSleepZzz,
  1: MonotoneMoon
};

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { colors, spacing, borderRadius: br } = useTheme();
  const [range, setRange] = useState(7);
  const [checkins, setCheckins] = useState([]);
  const [streak, setStreakVal] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [range])
  );

  const loadData = async () => {
    const { start, end } = getDateRange(range);
    const data = await getCheckIns(start, end);
    setCheckins(data);
    const s = await getStreak();
    setStreakVal(s);
  };

  const avgMood = checkins.length
    ? (checkins.reduce((a, c) => a + c.mood, 0) / checkins.length).toFixed(1)
    : '—';
  const avgEnergy = checkins.length
    ? (checkins.reduce((a, c) => a + c.energy, 0) / checkins.length).toFixed(1)
    : '—';

  const chartLabels = checkins.length > 0
    ? checkins.map((c) => getDayOfWeek(c.date))
    : ['—'];
  const moodData = checkins.length > 0 ? checkins.map((c) => c.mood) : [0];
  const energyData = checkins.length > 0 ? checkins.map((c) => c.energy) : [0];

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    color: (opacity = 1) => colors.primary.replace(')', `, ${opacity})`).replace('rgb', 'rgba'),
    strokeWidth: 2,
    barPercentage: 0.5,
    decimalCount: 0,
    propsForDots: { r: '5', strokeWidth: '2', stroke: colors.primaryDark },
    propsForLabels: { fontSize: 11, fontFamily: 'Inter_400Regular' },
    labelColor: () => colors.textSecondary,
  };

  const insights = [];
  if (checkins.length >= 3) {
    const last3 = checkins.slice(-3);
    const avg3 = last3.reduce((a, c) => a + c.mood, 0) / 3;
    if (avg3 >= 4) insights.push('Your mood has been positive recently. Keep doing what works!');
    if (avg3 <= 2) insights.push('You\'ve been going through a tough time. Remember, it\'s okay to seek support.');

    const goalsCompleted = checkins.filter((c) => c.goal_completed).length;
    if (goalsCompleted > checkins.length / 2) {
      insights.push('You tend to feel better on days when you complete a small goal.');
    }

    const energyTrend = checkins.slice(-3).map(c => c.energy);
    const energyAvg = energyTrend.reduce((a, b) => a + b, 0) / energyTrend.length;
    if (energyAvg >= 3.5) insights.push('Your energy has been steady. That\'s a great sign!');
  }

  if (checkins.length === 0) {
    insights.push('Start logging your mood to see patterns and insights here.');
  }

  const moodByDate = {};
  checkins.forEach((c) => { moodByDate[c.date] = c.mood; });

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
        Your Progress
      </Text>

      {/* Range Selector */}
      <View style={styles.rangeRow}>
        {[7, 14, 30].map((r) => (
          <TouchableOpacity
            key={r}
            onPress={() => setRange(r)}
            style={[
              styles.rangeBtn,
              {
                backgroundColor: range === r ? colors.primary : colors.surfaceAlt,
                borderRadius: br.full,
              },
            ]}
          >
            <Text
              style={[
                styles.rangeTxt,
                {
                  color: range === r ? '#FFF' : colors.textSecondary,
                  fontFamily: 'Inter_600SemiBold',
                },
              ]}
            >
              {r}d
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <WCCard style={[styles.summaryCard, { flex: 1, marginRight: 6 }]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.success + '33', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <EmotionGood size={28} />
          </View>
          <Text style={[styles.summaryVal, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {avgMood}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Avg Mood
          </Text>
        </WCCard>
        <WCCard style={[styles.summaryCard, { flex: 1, marginLeft: 3, marginRight: 3 }]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.warning + '33', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <Zap size={24} color={colors.warning} />
          </View>
          <Text style={[styles.summaryVal, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {avgEnergy}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Avg Energy
          </Text>
        </WCCard>
        <WCCard style={[styles.summaryCard, { flex: 1, marginLeft: 6 }]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent + '33', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <Heart size={24} color={colors.accent} />
          </View>
          <Text style={[styles.summaryVal, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {streak}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Streak
          </Text>
        </WCCard>
      </View>

      {/* Mood Chart */}
      {checkins.length > 1 && (
        <WCCard>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Mood Trend
          </Text>
          <LineChart
            data={{
              labels: chartLabels.length > 10
                ? chartLabels.filter((_, i) => i % Math.ceil(chartLabels.length / 7) === 0)
                : chartLabels,
              datasets: [{ data: moodData, strokeWidth: 2 }],
            }}
            width={screenWidth - spacing.md * 4}
            height={180}
            yAxisSuffix=""
            yAxisInterval={1}
            fromZero
            segments={4}
            chartConfig={chartConfig}
            bezier
            style={{ borderRadius: 12, marginTop: 8 }}
          />
        </WCCard>
      )}

      {/* Energy Chart */}
      {checkins.length > 1 && (
        <WCCard>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Energy Trend
          </Text>
          <LineChart
            data={{
              labels: chartLabels.length > 10
                ? chartLabels.filter((_, i) => i % Math.ceil(chartLabels.length / 7) === 0)
                : chartLabels,
              datasets: [{ data: energyData, strokeWidth: 2, color: (opacity) => `rgba(104, 211, 145, ${opacity})` }],
            }}
            width={screenWidth - spacing.md * 4}
            height={180}
            yAxisSuffix=""
            yAxisInterval={1}
            fromZero
            segments={4}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(104, 211, 145, ${opacity})`,
              propsForDots: { r: '5', strokeWidth: '2', stroke: '#4CAF88' },
            }}
            bezier
            style={{ borderRadius: 12, marginTop: 8 }}
          />
        </WCCard>
      )}

      {/* Mood History Calendar */}
      <WCCard>
        <Text style={[styles.chartTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Mood History
        </Text>
        <View style={styles.calGrid}>
          {checkins.map((c) => {
            const EmotionComp = MOOD_EMOTION_MAP[c.mood] || EmotionOkay;
            return (
              <View key={c.date} style={styles.calDay}>
                <Text style={[styles.calLabel, { color: colors.textLight, fontFamily: 'Inter_400Regular' }]}>
                  {getDayOfWeek(c.date)}
                </Text>
                <View style={[styles.calDot, { backgroundColor: 'transparent' }]}>
                  <EmotionComp size={34} />
                </View>
              </View>
            );
          })}
          {checkins.length === 0 && (
            <Text style={[styles.emptyText, { color: colors.textLight, fontFamily: 'Inter_400Regular' }]}>
              No entries yet. Start logging to see your history!
            </Text>
          )}
        </View>
      </WCCard>

      {/* Insights */}
      {insights.length > 0 && (
        <WCCard>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Insights
          </Text>
          {insights.map((insight, i) => (
            <View key={i} style={[styles.insightRow, { borderColor: colors.surfaceAlt }]}>
              <Text style={[styles.insightText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                {insight}
              </Text>
            </View>
          ))}
        </WCCard>
      )}

      {/* Recent Entries */}
      {checkins.length > 0 && (
        <WCCard>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Recent Entries
          </Text>
          {checkins.slice(-5).reverse().map((c) => {
            const EmotionComp = MOOD_EMOTION_MAP[c.mood] || EmotionOkay;
            const EnergyIcon = ENERGY_ICONS[c.energy] || Zap;
            return (
              <View key={c.date} style={[styles.entryRow, { borderColor: colors.surfaceAlt }]}>
                <Text style={[styles.entryDate, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                  {formatDisplayDate(c.date)}
                </Text>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <EmotionComp size={22} />
                  <EnergyIcon size={20} color={colors.textLight} />
                </View>
              </View>
            );
          })}
        </WCCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  title: { fontSize: 28, marginBottom: 16 },
  rangeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  rangeBtn: { paddingHorizontal: 18, paddingVertical: 8 },
  rangeTxt: { fontSize: 14 },
  summaryRow: { flexDirection: 'row', marginBottom: 4 },
  summaryCard: { alignItems: 'center', paddingVertical: 16 },
  summaryVal: { fontSize: 22 },
  summaryLabel: { fontSize: 12, marginTop: 2 },
  chartTitle: { fontSize: 16, marginBottom: 8 },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-start' },
  calDay: { alignItems: 'center', width: 42 },
  calLabel: { fontSize: 10, marginBottom: 4 },
  calDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  insightRow: { borderTopWidth: 1, paddingVertical: 10 },
  insightText: { fontSize: 14, lineHeight: 20 },
  entryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
  entryDate: { fontSize: 13 },
});
