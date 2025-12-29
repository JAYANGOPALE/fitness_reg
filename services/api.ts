import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiBaseUrl = () => {
  if (__DEV__) {
    // Attempt to automatically get the packager's IP address
    const debuggerHost = Constants.expoConfig?.hostUri;
    const localhost = debuggerHost?.split(':')[0];

    if (localhost) {
      return `http://${localhost}:3000`;
    }

    // Fallback for emulators if hostUri is not available
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3000';
    } else {
      return 'http://localhost:3000';
    }
  }
  
  // Production URL (should be set in environment variables in a real app)
  return process.env.EXPO_PUBLIC_API_BASE_URL || 'https://your-production-api-url.com';
};

const API_BASE_URL = getApiBaseUrl();

export interface ChatRequest {
  message: string;
  personality: 'A' | 'B' | 'C';
  daysUsed: number;
  lifestyleData: {
    steps: number;
    exercise: number; // minutes
    sleep: number; // hours
  };
  userId?: string;
}

export interface ChatResponse {
  message: string;
  coins?: number;
  isSafetyResponse?: boolean;
}

export interface HistoryItem {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

/**
 * Send a chat message to the backend API
 */
export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data: ChatResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
}

/**
 * Get User Coins
 */
export async function getUserCoins(userId: string): Promise<number> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/user/${userId}`);
    if (!response.ok) return 0;
    const data = await response.json();
    return data.coins || 0;
  } catch (error) {
    console.warn('Error fetching coins:', error);
    return 0;
  }
}

/**
 * Get Chat History
 */
export async function getChatHistory(userId: string): Promise<HistoryItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/history/${userId}`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.history || [];
  } catch (error) {
    console.warn('Error fetching history:', error);
    return [];
  }
}

// Cache for medical keywords
let cachedMedicalKeywords: string[] = ['broken', 'bleeding', 'heart attack', 'pain', 'injury', 'fracture', 'medication', 'swelling', 'fever', 'diagnose'];

/**
 * Fetch configuration from the backend, including dynamic medical keywords
 */
export async function fetchConfig(): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/config`);
    if (response.ok) {
      const data = await response.json();
      if (data.medicalKeywords && Array.isArray(data.medicalKeywords)) {
        cachedMedicalKeywords = data.medicalKeywords;
      }
    }
  } catch (error) {
    console.log('Could not fetch remote config, using defaults.');
  }
}

/**
 * Check if message contains medical keywords (client-side safety check)
 */
export function containsMedicalKeywords(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return cachedMedicalKeywords.some(keyword => lowerMessage.includes(keyword));
}

