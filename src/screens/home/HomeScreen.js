import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TextInput, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../theme/ThemeContext';
import MoodSelector from '../../components/MoodSelector';
import EnergySelector from '../../components/EnergySelector';
import StreakBadge from '../../components/StreakBadge';
import GoalCard from '../../components/GoalCard';
import WCCard from '../../components/WCCard';
import WCButton from '../../components/WCButton';
import { saveCheckIn, toggleGoalComplete } from '../../sync/syncEngine';
import { getCheckIn, getStreak, getGoalsForDate } from '../../storage/database';
import { getTodayString, getGreeting } from '../../utils/dateHelpers';
import { REFLECTION_PROMPTS, FEELING_TAGS } from '../../constants/resources';
import { MonotoneSearch, MonotoneChart, MonotoneFlag, MonotoneBrain } from '../../components/icons/MonotoneIcons';
import { Bell } from 'lucide-react-native';

export default function HomeScreen({ navigation }) {
  const { colors, spacing, borderRadius: br } = useTheme();
  const today = getTodayString();

  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [note, setNote] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [promptQ, setPromptQ] = useState('');
  const [promptA, setPromptA] = useState('');
  const [streak, setStreak] = useState(0);
  const [saved, setSaved] = useState(false);
  const [goals, setGoals] = useState([]);

  const loadData = async () => {
    try {
      const existing = await getCheckIn(today);
      if (existing) {
        setMood(existing.mood);
        setEnergy(existing.energy);
        setNote(existing.note || '');
        setSelectedTags(existing.tags ? existing.tags.split(',') : []);
        setPromptQ(existing.prompt_question || '');
        setPromptA(existing.prompt_answer || '');
        setSaved(true);
      } else {
        const idx = Math.floor(Math.random() * REFLECTION_PROMPTS.length);
        setPromptQ(REFLECTION_PROMPTS[idx]);
      }
      const s = await getStreak();
      setStreak(s);
      const g = await getGoalsForDate(today);
      setGoals(g);
    } catch (e) {
      console.log('Load error', e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSave = async () => {
    if (!mood || !energy) {
      Alert.alert('Quick check', 'Please select your mood and energy level');
      return;
    }
    await saveCheckIn({
      date: today,
      mood,
      energy,
      note,
      tags: selectedTags.join(','),
      promptQuestion: promptQ,
      promptAnswer: promptA,
      goalCompleted: goals.some((g) => g.completed),
    });
    setSaved(true);
    const s = await getStreak();
    setStreak(s);
    Alert.alert('Saved ✨', 'Your check-in has been recorded. Keep up the great work!');
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleGoalToggle = async (id, completed) => {
    await toggleGoalComplete(id, completed);
    const g = await getGoalsForDate(today);
    setGoals(g);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.subGreeting, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
              {saved ? 'Welcome back' : 'Good morning'}
            </Text>
            <Text style={[styles.greeting, { color: colors.text, fontFamily: 'PlayfairDisplay_700Bold' }]}>
              {getGreeting()}
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <MonotoneSearch size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Bell size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Streak */}
        <StreakBadge streak={streak} />

        {/* Mood */}
        <WCCard>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Your Mood
          </Text>
          <MoodSelector selected={mood} onSelect={setMood} />
        </WCCard>

        {/* Energy */}
        <WCCard>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Your Energy
          </Text>
          <EnergySelector selected={energy} onSelect={setEnergy} />
        </WCCard>

        {/* Tags */}
        <WCCard>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            How else are you feeling? (optional)
          </Text>
          <View style={styles.tagsContainer}>
            {FEELING_TAGS.map((tag) => {
              const isActive = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[
                    styles.tag,
                    {
                      backgroundColor: isActive ? colors.primary : colors.surfaceAlt,
                      borderRadius: br.full,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagText,
                      {
                        color: isActive ? '#FFF' : colors.textSecondary,
                        fontFamily: 'Inter_400Regular',
                      },
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </WCCard>

        {/* Reflection Prompt */}
        <WCCard>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Quick Reflection
          </Text>
          <Text style={[styles.promptText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
            {promptQ}
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
                borderRadius: br.md,
                fontFamily: 'Inter_400Regular',
              },
            ]}
            placeholder="Your thoughts... (optional)"
            placeholderTextColor={colors.textLight}
            value={promptA}
            onChangeText={setPromptA}
            multiline
            textAlignVertical="top"
          />
        </WCCard>

        {/* Note */}
        <WCCard>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            Notes (optional)
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
                borderRadius: br.md,
                fontFamily: 'Inter_400Regular',
              },
            ]}
            placeholder="Anything else you want to note..."
            placeholderTextColor={colors.textLight}
            value={note}
            onChangeText={setNote}
            multiline
            textAlignVertical="top"
          />
        </WCCard>

        {/* Today's Goal */}
        {goals.length > 0 && (
          <WCCard>
            <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              Today's Goal
            </Text>
            {goals.map((g) => (
              <GoalCard key={g.id} goal={g} onToggle={handleGoalToggle} compact />
            ))}
          </WCCard>
        )}

        {/* Save Button */}
        <WCButton
          title={saved ? 'Update Check-in' : 'Save Check-in'}
          onPress={handleSave}
          style={{ marginTop: 8 }}
        />

        {/* Quick Links */}
        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={[styles.linkCard, { backgroundColor: colors.surfaceAlt, borderRadius: br.lg }]}
            onPress={() => navigation.navigate('Progress')}
          >
            <View style={[styles.linkIconWrapper, { backgroundColor: colors.primary + '33' }]}>
              <MonotoneChart size={22} color={colors.primaryDark} />
            </View>
            <Text style={[styles.linkLabel, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              Progress
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.linkCard, { backgroundColor: colors.surfaceAlt, borderRadius: br.lg }]}
            onPress={() => navigation.navigate('Goals')}
          >
            <View style={[styles.linkIconWrapper, { backgroundColor: colors.accent + '33' }]}>
              <MonotoneFlag size={22} color={colors.accent} />
            </View>
            <Text style={[styles.linkLabel, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              Goals
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.linkCard, { backgroundColor: colors.surfaceAlt, borderRadius: br.lg }]}
            onPress={() => navigation.navigate('Learn')}
          >
            <View style={[styles.linkIconWrapper, { backgroundColor: colors.warning + '33' }]}>
              <MonotoneBrain size={22} color={colors.warning} />
            </View>
            <Text style={[styles.linkLabel, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              Learn
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  greeting: { fontSize: 28, marginBottom: 4 },
  subGreeting: { fontSize: 13, marginBottom: 4 },
  sectionTitle: { fontSize: 16, marginBottom: 12 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 8 },
  tagText: { fontSize: 13 },
  promptText: { fontSize: 15, marginBottom: 10, fontStyle: 'italic' },
  textInput: {
    minHeight: 60,
    padding: 12,
    fontSize: 14,
  },
  quickLinks: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  linkCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  linkIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  linkLabel: { fontSize: 13 },
});
