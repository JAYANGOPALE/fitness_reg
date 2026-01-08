import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

type PersonalityType = 'A' | 'B' | 'C';

const personalityDescriptions = {
  A: {
    title: 'Motivator',
    subtitle: 'High Energy & Support',
    description: 'Perfect for building confidence. Expect emojis, praise, and gentle nudges.',
    icon: 'star.fill',
    gradient: ['#F59E0B', '#FBBF24'] as const,
  },
  B: {
    title: 'Explorer',
    subtitle: 'Fun & Creative',
    description: 'Bored of routines? I\'ll keep things fresh with games and variety.',
    icon: 'paperplane.fill',
    gradient: ['#10B981', '#34D399'] as const,
  },
  C: {
    title: 'Strategist',
    subtitle: 'Data & Discipline',
    description: 'Straight to the point. Metrics, plans, and no-nonsense coaching.',
    icon: 'chart.bar.fill',
    gradient: ['#4F46E5', '#818CF8'] as const,
  },
};

export default function WelcomeScreen() {
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType>('A');
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const handleStartChat = () => {
    router.push({
      pathname: '/chat',
      params: { personality: selectedPersonality },
    });
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#4F46E5', '#60EFFF']}
              style={styles.logoGradient}
            >
              <Text style={styles.logoText}>FIT</Text>
            </LinearGradient>
          </View>
          <ThemedText type="title" style={styles.title}>
            Choose Your Coach
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            I adapt to your style. Who do you want in your corner today?
          </ThemedText>
        </View>

        <View style={styles.cardsContainer}>
          {(['A', 'B', 'C'] as PersonalityType[]).map((type) => {
            const isSelected = selectedPersonality === type;
            const desc = personalityDescriptions[type];

            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.card,
                  {
                    backgroundColor: isSelected 
                      ? (isDark ? 'rgba(79, 70, 229, 0.2)' : '#EEF2FF') 
                      : theme.card,
                    borderColor: isSelected ? theme.primary : 'transparent',
                  },
                ]}
                onPress={() => setSelectedPersonality(type)}
                activeOpacity={0.9}
              >
                 <View style={styles.cardHeader}>
                    <LinearGradient
                      colors={desc.gradient}
                      style={styles.cardIcon}
                    >
                      <IconSymbol name={desc.icon} size={20} color="#FFF" />
                    </LinearGradient>
                    <View style={styles.cardHeaderText}>
                      <ThemedText type="defaultSemiBold" style={styles.cardTitle}>{desc.title}</ThemedText>
                      <ThemedText type="caption" style={styles.cardSubtitle}>{desc.subtitle}</ThemedText>
                    </View>
                    <View style={[styles.radio, isSelected && { borderColor: theme.primary }]}>
                       {isSelected && <View style={[styles.radioInner, { backgroundColor: theme.primary }]} />} 
                    </View>
                 </View>
                 <ThemedText style={styles.cardDesc}>{desc.description}</ThemedText>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.background }]}>
        <TouchableOpacity
          onPress={handleStartChat}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4F46E5', '#4338CA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.startButton}
          >
            <Text style={styles.startButtonText}>Start Training</Text>
            <IconSymbol name="chevron.right" size={20} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 80 : 60,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    marginBottom: 24,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-5deg' }],
  },
  logoText: {
    color: 'white',
    fontSize: 28,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  title: {
    fontSize: 32,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: '80%',
  },
  cardsContainer: {
    gap: 16,
  },
  card: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    marginBottom: 2,
  },
  cardSubtitle: {
    textTransform: 'uppercase',
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  cardDesc: {
    opacity: 0.7,
    lineHeight: 22,
    paddingLeft: 64, // Align with text start
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 8,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
});