import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import GoalCard from '../../components/GoalCard';
import WCButton from '../../components/WCButton';
import { saveGoal, toggleGoalComplete, deleteGoal } from '../../sync/syncEngine';
import { getGoalsForDate, getGoalsSummary } from '../../storage/database';
import { getTodayString, getDaysAgo, formatDisplayDate } from '../../utils/dateHelpers';
import { SUGGESTED_GOALS } from '../../constants/resources';
import { MonotoneFlag, MonotoneCheckRound, MonotoneSun } from '../../components/icons/MonotoneIcons';
import { ChevronDown, ChevronUp, Star, Flame, Zap, Sparkles } from 'lucide-react-native';
import { MonotoneBrain, MonotoneChat, MonotoneDocument } from '../../components/icons/MonotoneIcons';

const ICON_MAP = {
  Flame, Sparkles, MonotoneSun,
  Wind: Zap,
  MessageCircle: MonotoneChat,
  BookOpen: MonotoneBrain,
  Apple: Star,
  Monitor: MonotoneDocument,
  Music: Sparkles,
  PenLine: MonotoneDocument,
  Sun: MonotoneSun,
  GlassWater: Zap,
};

export default function GoalsScreen() {
  const { colors, spacing, borderRadius: br } = useTheme();
  const today = getTodayString();

  const [goals, setGoals] = useState([]);
  const [customGoal, setCustomGoal] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [weekSummary, setWeekSummary] = useState({ total: 0, completed: 0 });

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const todayGoals = await getGoalsForDate(today);
    setGoals(todayGoals);

    const weekStart = getDaysAgo(6);
    const weekGoals = await getGoalsSummary(weekStart, today);
    setWeekSummary({
      total: weekGoals.length,
      completed: weekGoals.filter((g) => g.completed).length,
    });
  };

  const addSuggested = async (suggested) => {
    await saveGoal({ date: today, title: suggested.title, isCustom: false });
    setShowSuggestions(false);
    await loadData();
  };

  const addCustom = async () => {
    if (!customGoal.trim()) return;
    await saveGoal({ date: today, title: customGoal.trim(), isCustom: true });
    setCustomGoal('');
    await loadData();
  };

  const handleToggle = async (id, completed) => {
    await toggleGoalComplete(id, completed);
    await loadData();
    if (completed) {
      Alert.alert('Well done!', 'Every small step counts towards your wellbeing.');
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Remove goal?', 'This will remove the goal for today.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteGoal(id);
          await loadData();
        },
      },
    ]);
  };

  const completedToday = goals.filter((g) => g.completed).length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerTitleRow}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'PlayfairDisplay_700Bold' }]}>
          Micro Goals
        </Text>
        <MonotoneFlag size={28} color={colors.primary} />
      </View>
      <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
        One small step at a time. Choose a gentle goal for today.
      </Text>

      {/* Weekly Summary */}
      <View style={styles.summaryRow}>
        <WCCard style={[styles.summaryCard, { flex: 1, marginRight: 8 }]}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
            <MonotoneCheckRound size={24} color={colors.primary} />
          </View>
          <Text style={[styles.weekNum, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {weekSummary.completed}
          </Text>
          <Text style={[styles.weekLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Done this week
          </Text>
        </WCCard>
        <WCCard style={[styles.summaryCard, { flex: 1 }]}>
          <View style={[styles.iconCircle, { backgroundColor: colors.accent + '20' }]}>
            <MonotoneFlag size={24} color={colors.accent} />
          </View>
          <Text style={[styles.weekNum, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
            {weekSummary.total}
          </Text>
          <Text style={[styles.weekLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Total goals set
          </Text>
        </WCCard>
      </View>

      {/* Today's Goals */}
      <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
        Today's Goals
      </Text>

      {goals.length === 0 ? (
        <WCCard>
          <View style={{ alignItems: 'center', paddingVertical: 10 }}>
            <Sparkles size={32} color={colors.primary} style={{ marginBottom: 12, opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
              No goals set for today yet.{'\n'}Pick a suggestion or create your own!
            </Text>
          </View>
        </WCCard>
      ) : (
        goals.map((g) => (
          <TouchableOpacity key={g.id} onLongPress={() => handleDelete(g.id)}>
            <GoalCard goal={g} onToggle={handleToggle} />
          </TouchableOpacity>
        ))
      )}

      {completedToday > 0 && (
        <View style={[styles.congrats, { backgroundColor: colors.success + '15', borderRadius: br.lg }]}>
          <Star size={18} color={colors.success} style={{ marginRight: 8 }} />
          <Text style={[styles.congratsText, { color: colors.success, fontFamily: 'Inter_600SemiBold' }]}>
            {completedToday === goals.length ? 'All goals completed! Amazing!' : 'Keep going, you\'re doing great!'}
          </Text>
        </View>
      )}

      {/* Add Custom */}
      <WCCard>
        <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Create Your Own
        </Text>
        <View style={styles.addRow}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
                borderRadius: br.md,
                fontFamily: 'Inter_400Regular',
                flex: 1,
              },
            ]}
            placeholder="e.g. Take a mindful walk..."
            placeholderTextColor={colors.textLight}
            value={customGoal}
            onChangeText={setCustomGoal}
          />
          <WCButton title="Add" onPress={addCustom} style={{ marginLeft: 8, minWidth: 60 }} />
        </View>
      </WCCard>

      {/* Suggestions */}
      <TouchableOpacity onPress={() => setShowSuggestions(!showSuggestions)}>
        <WCCard>
          <View style={styles.suggestHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold', marginBottom: 0 }]}>
              Suggested Goals
            </Text>
            {showSuggestions ? <ChevronUp size={20} color={colors.textSecondary} /> : <ChevronDown size={20} color={colors.textSecondary} />}
          </View>
        </WCCard>
      </TouchableOpacity>

      {showSuggestions && (
        <View style={styles.suggestGrid}>
          {SUGGESTED_GOALS.map((sg, i) => {
            const Icon = ICON_MAP[sg.icon] || MonotoneFlag;
            return (
              <TouchableOpacity
                key={i}
                onPress={() => addSuggested(sg)}
                style={[
                  styles.suggestCard,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: br.lg,
                  },
                ]}
              >
                <View style={[styles.suggestIconWrapper, { backgroundColor: colors.primary + '15' }]}>
                  <Icon size={20} color={colors.primary} />
                </View>
                <Text style={[styles.suggestTitle, { color: colors.text, fontFamily: 'Inter_500Medium' }]}>
                  {sg.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 28 },
  subtitle: { fontSize: 15, marginBottom: 24, lineHeight: 22 },
  sectionTitle: { fontSize: 16, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', marginBottom: 20 },
  summaryCard: { alignItems: 'center', paddingVertical: 16 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  weekNum: { fontSize: 24 },
  weekLabel: { fontSize: 12, marginTop: 4 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  congrats: { padding: 14, marginBottom: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  congratsText: { fontSize: 15 },
  addRow: { flexDirection: 'row', alignItems: 'center' },
  input: { padding: 12, fontSize: 14, minHeight: 46 },
  suggestHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  suggestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  suggestCard: {
    width: '48%',
    paddingHorizontal: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  suggestIconWrapper: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  suggestTitle: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
