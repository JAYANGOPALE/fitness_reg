import { Platform } from 'react-native';

// For Android emulator, use 10.0.2.2 instead of localhost
// For iOS simulator, use localhost
// For physical devices, use your computer's local IP
const getApiBaseUrl = () => {
  if (__DEV__) {
    // Using local IP address for physical device testing
    return 'http://192.168.29.162:3000';
  }
  return 'https://your-production-api-url.com';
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

/**
 * Check if message contains medical keywords (client-side safety check)
 */
export function containsMedicalKeywords(message: string): boolean {
  const medicalKeywords = ['broken', 'bleeding', 'heart attack', 'pain', 'injury', 'fracture', 'medication', 'swelling', 'fever', 'diagnose'];
  const lowerMessage = message.toLowerCase();
  return medicalKeywords.some(keyword => lowerMessage.includes(keyword));
}

