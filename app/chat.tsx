import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Markdown from 'react-native-markdown-display';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { sendChatMessage, containsMedicalKeywords, ChatRequest, getUserCoins } from '@/services/api';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function ChatScreen() {
  const params = useLocalSearchParams();
  const personality = (params.personality as 'A' | 'B' | 'C') || 'A';
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const scrollViewRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: personality === 'A' 
        ? '🌟 **Ready to crush it?** I\'m here to hype you up! What are we working on today?'
        : personality === 'B'
        ? 'Hey! 🎲 **Let\'s mix it up.** What kind of adventure are you looking for?'
        : 'Systems online. 📊 **Ready for input.** State your goal.',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [daysUsed] = useState(0); 
  const [coins, setCoins] = useState(0);
  const userId = 'default_user'; 

  const lifestyleData = {
    steps: 4200,
    exercise: 25, 
    sleep: 5.5,
  };

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  useEffect(() => {
    getUserCoins(userId).then(setCoins);
  }, []);

  const handleSendMessage = async () => {
    const trimmedMessage = inputText.trim();
    if (!trimmedMessage || isLoading) return;

    if (containsMedicalKeywords(trimmedMessage)) {
      Alert.alert(
        'Safety Notice',
        'I cannot provide medical advice. Please consult a professional for health concerns.',
        [{ text: 'Understood' }]
      );
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: trimmedMessage,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const request: ChatRequest = {
        message: trimmedMessage,
        personality,
        daysUsed,
        lifestyleData,
        userId: userId,
      };

      const response = await sendChatMessage(request);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.message,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
      if (response.coins !== undefined) {
        setCoins(response.coins);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Connection error. Please try again.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const markdownStyles = {
    body: {
      color: theme.text,
      fontSize: 16,
      lineHeight: 24,
    },
    strong: {
        fontWeight: '700',
        color: theme.primary,
    },
    paragraph: {
      marginTop: 0,
      marginBottom: 8,
    },
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.background }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <IconSymbol name="chevron.left" size={24} color={theme.text} />
          </TouchableOpacity>
          
          <View style={styles.headerTitleContainer}>
            <ThemedText type="defaultSemiBold" style={styles.headerTitle}>
              {personality === 'A' ? 'Coach (Motivator)' : personality === 'B' ? 'Coach (Explorer)' : 'Coach (Strategist)'}
            </ThemedText>
            <View style={styles.coinBadge}>
                <Text style={styles.coinText}>🪙 {coins}</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/history')}
            style={styles.headerButton}
          >
            <IconSymbol name="clock.fill" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => {
             if (message.isUser) {
                 return (
                    <View key={message.id} style={styles.userMessageWrapper}>
                        <LinearGradient
                            colors={['#4F46E5', '#4338CA']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.userBubble}
                        >
                            <Text style={styles.userMessageText}>{message.text}</Text>
                        </LinearGradient>
                    </View>
                 );
             } else {
                 return (
                    <View key={message.id} style={styles.aiMessageWrapper}>
                        <View style={[styles.aiBubble, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}>
                            <Markdown style={markdownStyles}>{message.text}</Markdown>
                        </View>
                    </View>
                 );
             }
          })}
          {isLoading && (
            <View style={styles.loadingWrapper}>
              <View style={[styles.aiBubble, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF', paddingVertical: 16 }]}>
                <ActivityIndicator size="small" color={theme.primary} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={[styles.inputContainer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <View style={[styles.inputWrapper, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TextInput
                style={[styles.input, { color: theme.text }]}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Ask your coach..."
                placeholderTextColor={theme.textSecondary}
                multiline
                maxLength={500}
                editable={!isLoading}
                onSubmitEditing={handleSendMessage}
            />
          </View>
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <LinearGradient
                colors={!inputText.trim() || isLoading ? ['#9CA3AF', '#9CA3AF'] : ['#4F46E5', '#4338CA']}
                style={styles.sendButtonGradient}
            >
                <IconSymbol name="paperplane.fill" size={18} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  headerButton: {
    padding: 8,
    borderRadius: 20,
  },
  headerTitleContainer: {
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  coinBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  coinText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#D97706',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 20,
  },
  userMessageWrapper: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    maxWidth: '85%',
  },
  aiMessageWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 16,
    maxWidth: '85%',
  },
  userBubble: {
    padding: 16,
    borderRadius: 20,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    padding: 16,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  userMessageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 24,
  },
  loadingWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    borderTopWidth: 1,
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 24,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 120,
    fontSize: 16,
  },
  sendButton: {
    marginBottom: 2, 
  },
  sendButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
});