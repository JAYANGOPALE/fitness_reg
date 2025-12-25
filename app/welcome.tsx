import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';

type PersonalityType = 'A' | 'B' | 'C';

const personalityDescriptions = {
  A: {
    title: 'Type A: Encouragement Seeker',
    description: 'Highly supportive coaching with emojis and focus on small wins. Perfect if you need motivation and positive reinforcement.',
  },
  B: {
    title: 'Type B: Creative Explorer',
    description: 'Fun, playful coaching with non-traditional workouts. Great for those who want variety and avoid strict routines.',
  },
  C: {
    title: 'Type C: Goal Finisher',
    description: 'Concise, data-driven coaching with checklists and bullet points. Ideal for those who want actionable, structured guidance.',
  },
};

export default function WelcomeScreen() {
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType>('A');
  const router = useRouter();
  const colorScheme = useColorScheme();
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
          <ThemedText type="title" style={styles.title}>
            🏋️ Adaptive Fitness Companion
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Your personalized AI fitness coach that adapts to your personality and progress
          </ThemedText>
        </View>

        <View style={styles.introSection}>
          <ThemedText style={styles.introText}>
            Choose your coaching style to get started. Don't worry, you can always change it later!
          </ThemedText>
        </View>

        <View style={styles.personalitySection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Select Your Personality Type
          </ThemedText>

          {(['A', 'B', 'C'] as PersonalityType[]).map((type) => {
            const isSelected = selectedPersonality === type;
            const desc = personalityDescriptions[type];

            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.personalityCard,
                  isSelected && styles.personalityCardSelected,
                  isSelected && isDark && styles.personalityCardSelectedDark,
                ]}
                onPress={() => setSelectedPersonality(type)}
                activeOpacity={0.7}
              >
                <View style={styles.personalityHeader}>
                  <View
                    style={[
                      styles.radioButton,
                      isSelected && styles.radioButtonSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioButtonInner} />}
                  </View>
                  <ThemedText type="defaultSemiBold" style={styles.personalityTitle}>
                    {desc.title}
                  </ThemedText>
                </View>
                <ThemedText style={styles.personalityDescription}>
                  {desc.description}
                </ThemedText>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.startButton, isDark && styles.startButtonDark]}
          onPress={handleStartChat}
          activeOpacity={0.8}
        >
          <Text style={styles.startButtonText}>Start Chat</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <ThemedText style={styles.footerText}>
            💡 Tip: The coach adapts its style based on how long you've been using the app
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
    paddingHorizontal: 20,
  },
  introSection: {
    marginBottom: 25,
    padding: 15,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  introText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  personalitySection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    marginBottom: 15,
    fontWeight: '600',
  },
  personalityCard: {
    padding: 18,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  personalityCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  personalityCardSelectedDark: {
    borderColor: '#0A84FF',
    backgroundColor: 'rgba(10, 132, 255, 0.2)',
  },
  personalityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#007AFF',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
  personalityTitle: {
    fontSize: 16,
    flex: 1,
  },
  personalityDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 36,
    opacity: 0.8,
  },
  startButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startButtonDark: {
    backgroundColor: '#0A84FF',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: 'rgba(142, 142, 147, 0.1)',
    marginBottom: 20,
  },
  footerText: {
    fontSize: 13,
    textAlign: 'center',
    opacity: 0.7,
  },
});

