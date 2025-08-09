import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function FavoritesScreen() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={[styles.emoji, { fontSize: 64 }]}>❤️</Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>Mine Favoritter</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Dine favorittklubber og steder
          </Text>
        </View>

        <View style={[styles.emptyCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.emptyEmoji, { fontSize: 48 }]}>💔</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Ingen favoritter ennå</Text>
          <Text style={[styles.emptyDescription, { color: theme.colors.textSecondary }]}>
            Utforsk klubber og legg dem til favoritter ved å trykke på ❤️
          </Text>
        </View>

        <View style={[styles.featureCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>🔔 Smart varsler</Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
            Få beskjed når favorittklubben din har kort kø eller spesielle events
          </Text>
        </View>

        <View style={[styles.featureCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>📊 Favorittstatistikk</Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
            Se historikk og statistikk for dine favorittklubber
          </Text>
        </View>

        <View style={[styles.featureCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.featureTitle, { color: theme.colors.text }]}>👥 Del med venner</Text>
          <Text style={[styles.featureDescription, { color: theme.colors.textSecondary }]}>
            Se hva vennene dine har som favoritter og få anbefalinger
          </Text>
        </View>

        <View style={styles.comingSoonContainer}>
          <Text style={[styles.comingSoonText, { color: theme.colors.textSecondary }]}>
            Favoritfunksjonalitet kommer snart! 🚀
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  section: {
    alignItems: 'center',
    marginBottom: 40,
  },
  emoji: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyEmoji: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  featureCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  comingSoonContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  comingSoonText: {
    fontSize: 16,
    fontStyle: 'italic',
  },
}); 