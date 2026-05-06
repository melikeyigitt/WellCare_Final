import React from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import WCButton from '../../components/WCButton';

const HELPLINES = [
  {
    country: 'United Kingdom',
    lines: [
      { name: 'Samaritans', number: '116 123', note: 'Free 24/7 helpline' },
      { name: 'NHS Crisis Line', number: '111', note: 'Select option 2 for mental health' },
      { name: 'SHOUT Text Line', number: 'Text SHOUT to 85258', note: 'Free 24/7 text support' },
      { name: 'Mind', number: '0300 123 3393', note: 'Mon–Fri 9am–6pm' },
    ],
  },
  {
    country: 'United States',
    lines: [
      { name: '988 Suicide & Crisis Lifeline', number: '988', note: 'Call or text 24/7' },
      { name: 'Crisis Text Line', number: 'Text HOME to 741741', note: 'Free 24/7 text support' },
    ],
  },
  {
    country: 'International',
    lines: [
      { name: 'Befrienders Worldwide', number: 'www.befrienders.org', note: 'Find a helpline near you' },
    ],
  },
];

export default function SupportScreen({ navigation }) {
  const { colors, spacing, borderRadius: br } = useTheme();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 60 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
        Support & Safety
      </Text>

      {/* Emergency Banner */}
      <View style={[styles.emergencyBanner, { backgroundColor: colors.danger + '15', borderRadius: br.lg }]}>
        <Text style={[styles.emergencyTitle, { color: colors.danger, fontFamily: 'Inter_700Bold' }]}>
          If you are in immediate danger
        </Text>
        <Text style={[styles.emergencyBody, { color: colors.text, fontFamily: 'Inter_400Regular' }]}>
          Please call your local emergency services (999, 911, or 112) immediately.
        </Text>
      </View>

      {/* Disclaimer */}
      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Important Notice
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          WellCare is a wellbeing support and self-reflection tool. It is not a crisis service, diagnostic tool, or substitute for professional medical or psychological care.
          {'\n\n'}
          If you are experiencing persistent low mood, anxiety, or distress, please reach out to a healthcare professional or one of the services listed below.
        </Text>
      </WCCard>

      {/* Helplines */}
      {HELPLINES.map((group) => (
        <WCCard key={group.country}>
          <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            {group.country}
          </Text>
          {group.lines.map((line, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                const num = line.number.replace(/[^0-9]/g, '');
                if (num) Linking.openURL(`tel:${num}`);
              }}
              style={[styles.lineRow, { borderColor: colors.surfaceAlt }]}
            >
              <View>
                <Text style={[styles.lineName, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
                  {line.name}
                </Text>
                <Text style={[styles.lineNumber, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
                  {line.number}
                </Text>
                <Text style={[styles.lineNote, { color: colors.textLight, fontFamily: 'Inter_400Regular' }]}>
                  {line.note}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </WCCard>
      ))}

      {/* Encouragement */}
      <View style={[styles.encouragement, { backgroundColor: colors.primaryLight + '20', borderRadius: br.lg }]}>
        <Text style={[styles.encourageText, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
          Reaching out is a sign of strength. You are not alone.
        </Text>
      </View>

      <WCButton
        title="Back"
        variant="outline"
        onPress={() => navigation.goBack()}
        style={{ marginTop: spacing.md }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 60 },
  title: { fontSize: 28, marginBottom: 16 },
  emergencyBanner: { padding: 18, marginBottom: 12 },
  emergencyTitle: { fontSize: 18, marginBottom: 8 },
  emergencyBody: { fontSize: 15, lineHeight: 22 },
  heading: { fontSize: 16, marginBottom: 10 },
  body: { fontSize: 14, lineHeight: 22 },
  lineRow: { paddingVertical: 12, borderBottomWidth: 1 },
  lineName: { fontSize: 15, marginBottom: 2 },
  lineNumber: { fontSize: 17, marginBottom: 2 },
  lineNote: { fontSize: 12 },
  encouragement: { padding: 16, alignItems: 'center', marginTop: 4 },
  encourageText: { fontSize: 15, textAlign: 'center' },
});
