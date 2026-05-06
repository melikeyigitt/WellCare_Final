import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal, Linking, Alert } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../theme/ThemeContext';
import ResourceCard from '../../components/ResourceCard';
import WCButton from '../../components/WCButton';
import { RESOURCE_CATEGORIES, RESOURCES } from '../../constants/resources';
import { toggleBookmark } from '../../sync/syncEngine';
import { getBookmarks } from '../../storage/database';
import { MonotoneBrain, MonotoneMoon, MonotoneSun } from '../../components/icons/MonotoneIcons';
import { Star, Info, Sparkles, X, Flame, Heart } from 'lucide-react-native';
import { EmotionGood } from '../../components/icons/EmotionIcons';
import { MonotoneDocument } from '../../components/icons/MonotoneIcons';

const ICON_MAP = {
  Wind: Sparkles,
  Moon: MonotoneMoon,
  Smile: EmotionGood,
  Flame: Flame,
  Heart: Heart,
  Sparkles: Sparkles
};

export default function LearnScreen() {
  const { colors, spacing, borderRadius: br } = useTheme();
  const [activeCategory, setActiveCategory] = useState('all');
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [selectedResource, setSelectedResource] = useState(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadBookmarks();
    }, [])
  );

  const loadBookmarks = async () => {
    const bk = await getBookmarks();
    setBookmarkedIds(bk.map((b) => b.resource_id));
  };

  const handleBookmark = async (resourceId) => {
    await toggleBookmark(resourceId);
    await loadBookmarks();
  };

  const filtered =
    activeCategory === 'all'
      ? RESOURCES
      : activeCategory === 'bookmarks'
      ? RESOURCES.filter((r) => bookmarkedIds.includes(r.id))
      : RESOURCES.filter((r) => r.category === activeCategory);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerTitleRow}>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'PlayfairDisplay_700Bold' }]}>
            Learn & Grow
          </Text>
          <MonotoneBrain size={28} color={colors.primary} />
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          Evidence-based tips for your wellbeing journey.
        </Text>

        {/* Disclaimer Banner */}
        <TouchableOpacity
          onPress={() => setShowDisclaimer(true)}
          style={[styles.disclaimer, { backgroundColor: colors.primary + '15', borderRadius: br.md }]}
        >
          <Info size={18} color={colors.primary} style={{ marginRight: 10 }} />
          <Text style={[styles.disclaimerText, { color: colors.primary, fontFamily: 'Inter_400Regular', flex: 1 }]}>
            This content is for wellbeing education only, not medical advice. Tap to learn more.
          </Text>
        </TouchableOpacity>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          <TouchableOpacity
            onPress={() => setActiveCategory('all')}
            style={[
              styles.catBtn,
              {
                backgroundColor: activeCategory === 'all' ? colors.primary : colors.surfaceAlt,
                borderRadius: br.full,
              },
            ]}
          >
            <Text style={[styles.catText, { color: activeCategory === 'all' ? '#FFF' : colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveCategory('bookmarks')}
            style={[
              styles.catBtn,
              {
                backgroundColor: activeCategory === 'bookmarks' ? colors.accent : colors.surfaceAlt,
                borderRadius: br.full,
                flexDirection: 'row',
                alignItems: 'center',
              },
            ]}
          >
            <Star size={14} color={activeCategory === 'bookmarks' ? colors.text : colors.textSecondary} style={{ marginRight: 6 }} />
            <Text style={[styles.catText, { color: activeCategory === 'bookmarks' ? colors.text : colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>
              Saved
            </Text>
          </TouchableOpacity>
          {RESOURCE_CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Sparkles;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setActiveCategory(cat.id)}
                style={[
                  styles.catBtn,
                  {
                    backgroundColor: activeCategory === cat.id ? colors.primary : colors.surfaceAlt,
                    borderRadius: br.full,
                    flexDirection: 'row',
                    alignItems: 'center',
                  },
                ]}
              >
                <Icon size={14} color={activeCategory === cat.id ? '#FFF' : colors.textSecondary} style={{ marginRight: 6 }} />
                <Text style={[styles.catText, { color: activeCategory === cat.id ? '#FFF' : colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Resources */}
        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: colors.textLight, fontFamily: 'Inter_400Regular' }]}>
              {activeCategory === 'bookmarks' ? 'No saved resources yet. Tap the bookmark icon to save.' : 'No resources in this category yet.'}
            </Text>
          </View>
        ) : (
          filtered.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              isBookmarked={bookmarkedIds.includes(r.id)}
              onPress={() => setSelectedResource(r)}
              onBookmark={() => handleBookmark(r.id)}
            />
          ))
        )}

        {/* Sources Button */}
        <WCButton
          title="View Sources & Guidelines"
          variant="outline"
          onPress={() => setShowDisclaimer(true)}
          style={{ marginTop: 8 }}
        />
      </ScrollView>

      {/* Resource Detail Modal */}
      <Modal visible={!!selectedResource} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background, borderRadius: br.xl }]}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedResource(null)}>
              <X size={24} color={colors.textLight} />
            </TouchableOpacity>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'PlayfairDisplay_700Bold' }]}>
                {selectedResource?.title}
              </Text>
              <Text style={[styles.modalBody, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                {selectedResource?.summary}
              </Text>
              <View style={[styles.sourceBadge, { backgroundColor: colors.surfaceAlt, borderRadius: br.md }]}>
                <MonotoneDocument size={16} color={colors.primary} style={{ marginRight: 8 }} />
                <Text style={[styles.sourceText, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
                  Source: {selectedResource?.source}
                </Text>
              </View>
              <View style={[styles.disclaimerBox, { backgroundColor: colors.surfaceAlt, borderRadius: br.md }]}>
                <Text style={[styles.disclaimerSmall, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                  This content is for general wellbeing education. It is not a substitute for professional medical or psychological advice.
                </Text>
              </View>
              {selectedResource?.url ? (
                <TouchableOpacity
                  onPress={async () => {
                    const url = selectedResource.url;
                    const supported = await Linking.canOpenURL(url);
                    if (supported) await Linking.openURL(url);
                    else Alert.alert('Cannot open link', url);
                  }}
                  style={[
                    styles.openLinkBtn,
                    { backgroundColor: colors.primary, borderRadius: br.xl, marginTop: spacing.md },
                  ]}
                >
                  <ExternalLink size={18} color="#FFF" style={{ marginRight: 8 }} />
                  <Text style={{ color: '#FFF', fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>
                    Read full article on NHS
                  </Text>
                </TouchableOpacity>
              ) : null}
              <WCButton
                title="Done"
                variant="outline"
                onPress={() => setSelectedResource(null)}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Disclaimer Modal */}
      <Modal visible={showDisclaimer} animationType="slide" transparent>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <ScrollView style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl }}>
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
              Sources & Guidelines
            </Text>
            <Text style={[styles.modalBody, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
              The wellbeing content in WellCare is inspired by evidence-based guidance from trusted sources including:
              {'\n\n'}• NHS Every Mind Matters
              {'\n'}• NICE Clinical Guidelines
              {'\n'}• NHS Mental Health Resources
              {'\n'}• Mental Health Foundation
              {'\n'}• Sleep Foundation research
              {'\n\n'}This app provides general wellbeing education and self-care guidance. It is not a diagnostic tool and should not replace professional medical or psychological advice.
              {'\n\n'}If you are experiencing a mental health crisis, please contact your local emergency service or a crisis helpline immediately.
            </Text>
            <WCButton title="Close" onPress={() => setShowDisclaimer(false)} style={{ marginTop: spacing.md, marginBottom: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 28 },
  subtitle: { fontSize: 15, marginBottom: 16, lineHeight: 22 },
  disclaimer: { padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center' },
  disclaimerText: { fontSize: 13, lineHeight: 18 },
  catRow: { marginBottom: 16, flexGrow: 0 },
  catBtn: { paddingHorizontal: 16, paddingVertical: 10, marginRight: 8 },
  catText: { fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 14, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', maxHeight: '80%', padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  closeBtn: { alignSelf: 'flex-end', padding: 4, marginBottom: 8 },
  modalTitle: { fontSize: 24, marginBottom: 16, lineHeight: 32 },
  modalBody: { fontSize: 15, lineHeight: 24, marginBottom: 20 },
  sourceBadge: { padding: 12, marginBottom: 20, flexDirection: 'row', alignItems: 'center' },
  sourceText: { fontSize: 13 },
  disclaimerBox: { padding: 12 },
  disclaimerSmall: { fontSize: 12, lineHeight: 18 },
  modal: { flex: 1 },
  openLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    minHeight: 48,
  },
});
