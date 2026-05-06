import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import WCCard from '../../components/WCCard';
import WCButton from '../../components/WCButton';

export default function PrivacyScreen({ navigation }) {
  const { colors, spacing, borderRadius: br } = useTheme();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: 60 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
        Your Privacy
      </Text>

      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Privacy by Design (UK GDPR Article 25)
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          WellCare adopts a "Privacy by Design" approach. In accordance with Article 25 of the UK GDPR, we prioritise data protection from the initial design phase, ensuring that only the minimum data necessary for wellbeing tracking is collected.
        </Text>
      </WCCard>

      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Two ways to use WellCare
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {'• Anonymous (default): your check-ins, goals, reflections and bookmarks stay in a local SQLite database on this device. No account, no email, no network traffic.\n\n• Account (optional): if you want a backup or to use WellCare on another device, you can create an account using only an email address. We send a one-tap sign-in link to that email — no password is ever set or stored.'}
        </Text>
      </WCCard>

      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          What we send to the cloud (account mode)
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {'When you sign in, your check-ins, goals and bookmarks are synced to a Postgres database hosted in London (UK). Row-Level Security ensures only you can read or write your own rows.\n\n• Encrypted on the device before upload: your journal notes and reflection answers.\n• Sent in plain form: mood (1–5), energy (1–5), tag labels, and the date of each entry — these are needed for charts and pattern insights.\n• Not collected at all: name, date of birth, location, contacts, device identifiers, advertising IDs.'}
        </Text>
      </WCCard>

      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          About the encryption
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {'Notes and reflection answers are encrypted on this device with XSalsa20-Poly1305 before being sent to the cloud. The encryption key is derived deterministically from your account ID, so you can read your notes on any device after signing in.\n\nHonest disclosure: this is "convenience encryption". A determined party with full database access AND the WellCare source code could decrypt your notes. It protects against accidental exposure (analytics exports, support tickets, future data breaches of partial tables). It is not zero-knowledge encryption.'}
        </Text>
      </WCCard>

      <WCCard>
        <Text style={[styles.heading, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
          Your rights & control
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {'In alignment with the UK Data Protection Act 2018:\n\n• Right to Portability — export all your data as a structured JSON file from Settings.\n• Right to Erasure — delete all local data instantly. If you have an account, "Delete account" in the Account screen also removes everything from our cloud.\n• Inactivity policy — accounts that haven\'t signed in for 18 months are automatically deleted from the cloud.'}
        </Text>
      </WCCard>

      <View style={[styles.badge, { backgroundColor: colors.primaryLight + '20', borderRadius: br.lg }]}>
        <Text style={[styles.badgeText, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
          Privacy-first by design. Evidence-based and secure.
        </Text>
      </View>

      <WCButton
        title="Back to Settings"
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
  heading: { fontSize: 16, marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 22 },
  badge: { padding: 16, alignItems: 'center', marginTop: 4 },
  badgeText: { fontSize: 15 },
});
