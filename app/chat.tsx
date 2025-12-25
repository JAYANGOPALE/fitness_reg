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
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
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
  const isDark = colorScheme === 'dark';
  const scrollViewRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: personality === 'A' 
        ? '🌟 Welcome! I\'m here to support you on your fitness journey. How can I help you today?'
        : personality === 'B'
        ? 'Hey there! 🎉 Ready for some fun fitness adventures? What would you like to explore today?'
        : 'Welcome. Let\'s get started. What are your fitness goals?',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [daysUsed] = useState(0); // In a real app, this would come from user data/storage
  const [coins, setCoins] = useState(0);
  const userId = 'default_user'; // Hardcoded for this demo

  // Dummy lifestyle data as specified
  const lifestyleData = {
    steps: 4200,
    exercise: 25, // minutes
    sleep: 5.5, // hours
  };

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  useEffect(() => {
    // Fetch initial coin balance
    getUserCoins(userId).then(setCoins);
  }, []);

  const handleSendMessage = async () => {
    const trimmedMessage = inputText.trim();
    if (!trimmedMessage || isLoading) return;

    // Client-side safety check
    if (containsMedicalKeywords(trimmedMessage)) {
      Alert.alert(
        'Medical Advice Notice',
        'I cannot provide medical advice. Please see a doctor for any concerns about pain, injuries, or medical conditions.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Add user message to UI immediately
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
        text: 'Sorry, I encountered an error. Please check your connection and try again.',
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
      color: isDark ? '#FFFFFF' : '#000000',
      fontSize: 15,
      lineHeight: 22,
    },
    paragraph: {
      marginTop: 8,
      marginBottom: 8,
    },
    listItem: {
      marginTop: 4,
      marginBottom: 4,
    },
    bullet_list: {
      marginTop: 8,
      marginBottom: 8,
    },
    table: {
      borderWidth: 1,
      borderColor: isDark ? '#333' : '#ddd',
      borderRadius: 4,
      marginVertical: 8,
    },
    th: {
      backgroundColor: isDark ? '#333' : '#f0f0f0',
      padding: 8,
      fontWeight: 'bold',
    },
    td: {
      padding: 8,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#333' : '#ddd',
    },
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header */}
        <View style={[styles.header, isDark && styles.headerDark]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ThemedText style={styles.backButtonText}>← Back</ThemedText>
          </TouchableOpacity>
          
          <View style={styles.headerTitleContainer}>
            <ThemedText type="defaultSemiBold" style={styles.headerTitle}>
              Fitness Coach
            </ThemedText>
            <ThemedText style={styles.coinText}>🪙 {coins}</ThemedText>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/history')}
            style={styles.historyButton}
          >
            <ThemedText style={styles.historyButtonText}>History</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.isUser ? styles.userMessageWrapper : styles.aiMessageWrapper,
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  message.isUser
                    ? [styles.userBubble, isDark && styles.userBubbleDark]
                    : [styles.aiBubble, isDark && styles.aiBubbleDark],
                ]}
              >
                {message.isUser ? (
                  <Text style={[styles.messageText, styles.userMessageText]}>
                    {message.text}
                  </Text>
                ) : (
                  <Markdown style={markdownStyles}>{message.text}</Markdown>
                )}
              </View>
            </View>
          ))}
          {isLoading && (
            <View style={styles.loadingWrapper}>
              <View style={[styles.messageBubble, styles.aiBubble, isDark && styles.aiBubbleDark]}>
                <ActivityIndicator size="small" color={isDark ? '#FFFFFF' : '#000000'} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={[styles.inputContainer, isDark && styles.inputContainerDark]}>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type your message..."
            placeholderTextColor={isDark ? '#888' : '#999'}
            multiline
            maxLength={500}
            editable={!isLoading}
            onSubmitEditing={handleSendMessage}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
              isDark && styles.sendButtonDark,
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            activeOpacity={0.7}
          >
            <Text style={styles.sendButtonText}>Send</Text>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerDark: {
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  coinText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  historyButton: {
    padding: 8,
  },
  historyButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageWrapper: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  userMessageWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  aiMessageWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: '#007AFF',
  },
  userBubbleDark: {
    backgroundColor: '#0A84FF',
  },
  aiBubble: {
    backgroundColor: '#E5E5EA',
  },
  aiBubbleDark: {
    backgroundColor: '#2C2C2E',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  loadingWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  inputContainerDark: {
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  inputDark: {
    borderColor: '#2C2C2E',
    backgroundColor: '#1C1C1E',
    color: '#FFFFFF',
  },
  sendButton: {
    marginLeft: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDark: {
    backgroundColor: '#0A84FF',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

