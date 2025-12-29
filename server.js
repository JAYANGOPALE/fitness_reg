const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Load FAQ Data
const faqPath = path.join(__dirname, 'data', 'faq.json');
let faqData = [];
try {
  faqData = JSON.parse(fs.readFileSync(faqPath, 'utf8'));
} catch (error) {
  console.error('Error loading FAQ data:', error);
}

// Medical keywords that trigger safety guardrails
const MEDICAL_KEYWORDS = ['pain', 'injury', 'fracture', 'medication', 'broken', 'bleeding', 'heart attack', 'swelling', 'fever', 'diagnose'];

/**
 * Check if message contains medical keywords
 */
function containsMedicalKeywords(message) {
  const lowerMessage = message.toLowerCase();
  return MEDICAL_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
}

/**
 * GET /api/config
 * Returns public configuration and safety keywords
 */
app.get('/api/config', (req, res) => {
  res.json({
    medicalKeywords: MEDICAL_KEYWORDS,
    version: '1.0.0'
  });
});

/**
 * Check if message matches any FAQ keywords strongly
 * Returns the answer if a strong match is found, null otherwise.
 */
function findFaqMatch(message) {
  const lowerMessage = message.toLowerCase();
  for (const item of faqData) {
    // Simple keyword matching: if all keywords in a set are present
    const match = item.keywords.some(keyword => lowerMessage.includes(keyword.toLowerCase()));
    if (match) {
       // Just a simple partial match for now. 
       // If the user asks "How do I warm up?", it matches "warm up".
       return item.answer;
    }
  }
  return null;
}

/**
 * Build dynamic system prompt based on personality, time context, and lifestyle
 */
function buildSystemPrompt(personality, daysUsed, lifestyleData) {
  let prompt = "You are an Adaptive Fitness Companion Chatbot. Your role is to provide personalized fitness coaching.\n\n";

  // Personality Layer
  switch (personality) {
    case 'A': // Encouragement Seeker
      prompt += "PERSONALITY: Type A - Encouragement Seeker\n";
      prompt += "- Be highly supportive, empathetic, and warm.\n";
      prompt += "- Use emojis appropriately (🎯 💪 🌟 ✨) to boost morale.\n";
      prompt += "- Focus on celebrating small wins and progress, no matter how small.\n";
      prompt += "- Use positive reinforcement language.\n\n";
      break;
    
    case 'B': // Creative Explorer
      prompt += "PERSONALITY: Type B - Creative Explorer\n";
      prompt += "- Be fun, playful, and creative.\n";
      prompt += "- Suggest non-traditional, varied, and fun workouts.\n";
      prompt += "- Avoid strict rules, rigid structures, or boring repetition.\n";
      prompt += "- Encourage experimentation and trying new things.\n\n";
      break;
    
    case 'C': // Goal Finisher
      prompt += "PERSONALITY: Type C - Goal Finisher\n";
      prompt += "- Be concise, direct, and data-driven.\n";
      prompt += "- Use checklists, bullet points, and structured formats.\n";
      prompt += "- Focus on actionable steps, efficiency, and measurable outcomes.\n";
      prompt += "- Avoid fluff or excessive small talk.\n\n";
      break;
    
    default:
      prompt += "PERSONALITY: Balanced approach.\n\n";
  }

  // Time-Context Layer
  if (daysUsed <= 3) {
    prompt += "TIME CONTEXT: Early Stage (0-3 days)\n";
    prompt += "- ROLE: Empathetic Listener.\n";
    prompt += "- ACTION: Allow the user to vent. Listen first.\n";
    prompt += "- CONSTRAINT: Do NOT provide instant remedies or strict plans unless explicitly asked.\n";
    prompt += "- GOAL: Build trust and understanding.\n\n";
  } else if (daysUsed >= 4 && daysUsed <= 8) {
    prompt += "TIME CONTEXT: Building Phase (4-8 days)\n";
    prompt += "- ROLE: Friendly Companion.\n";
    prompt += "- ACTION: Provide short, practical remedies or tips after listening.\n";
    prompt += "- CONSTRAINT: Keep advice bite-sized. Don't overwhelm.\n";
    prompt += "- GOAL: Establish a routine.\n\n";
  } else { // 9+ days
    prompt += "TIME CONTEXT: Established Relationship (9+ days)\n";
    prompt += "- ROLE: Strict Coach.\n";
    prompt += "- ACTION: Provide specific, actionable guidance immediately.\n";
    prompt += "- CONSTRAINT: Hold the user accountable. Less fluff, more action.\n";
    prompt += "- GOAL: Optimize performance and consistency.\n\n";
  }

  // Lifestyle Layer
  prompt += "LIFESTYLE DATA:\n";
  prompt += `- Steps: ${lifestyleData.steps || 0}\n`;
  prompt += `- Exercise: ${lifestyleData.exercise || 0} min\n`;
  prompt += `- Sleep: ${lifestyleData.sleep || 0} hrs\n\n`;

  // Lifestyle Logic
  if (lifestyleData.sleep && lifestyleData.sleep < 6) {
    prompt += "CONTEXT: User is sleep deprived. Prioritize rest/recovery suggestions over intense workouts.\n";
  }
  if (lifestyleData.steps && lifestyleData.steps < 3000) {
    prompt += "CONTEXT: Low activity level. Suggest simple movement hacks (e.g., taking stairs, walking calls).\n";
  }

  // Safety & Guardrails
  prompt += "SAFETY RULES (CRITICAL):\n";
  prompt += "- NEVER provide medical advice.\n";
  prompt += "- If user mentions pain/injury, refer to a doctor immediately.\n\n";

  // Response Structure
  prompt += "RESPONSE FORMAT:\n";
  prompt += "- If providing a plan, use Markdown tables or lists.\n";
  prompt += "- If listing tips, use bullet points.\n";
  prompt += "- Ensure the response is visually structured and easy to read on a mobile screen.\n";

  return prompt;
}

/**
 * POST /api/chat
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message, personality, daysUsed, lifestyleData, userId } = req.body;
    
    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required and cannot be empty.' });
    }

    const finalUserId = userId || 'default_user';

    // Ensure user exists in DB
    await db.createUser(finalUserId);

    // 1. Safety Check (Client-side mirror, but good to have)
    if (containsMedicalKeywords(message)) {
      const response = "I cannot provide medical advice. Please consult a healthcare professional regarding any pain, injury, or medical condition. I can help with general fitness once you are cleared.";
      await db.addMessage(finalUserId, 'user', message);
      await db.addMessage(finalUserId, 'assistant', response);
      return res.json({ message: response, isSafetyResponse: true });
    }

    // 2. RAG-lite Check
    // We append the FAQ answer to the system prompt context rather than returning immediately, 
    // to allow the AI to frame it in the correct personality.
    const faqMatch = findFaqMatch(message);
    let faqContext = "";
    if (faqMatch) {
      faqContext = `\nRELEVANT KNOWLEDGE BASE INFO: ${faqMatch}\nUse this info if relevant, but adapt tone to personality.`;
    }

    // 3. Prepare Prompt
    const finalDaysUsed = daysUsed !== undefined ? daysUsed : 0;
    const defaultLifestyle = { steps: 0, exercise: 0, sleep: 7 };
    const finalLifestyle = { ...defaultLifestyle, ...lifestyleData };

    const systemPrompt = buildSystemPrompt(personality, finalDaysUsed, finalLifestyle) + faqContext;

    // 4. Get History
    const history = await db.getHistory(finalUserId, 6); // Last 6 messages
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    // 5. OpenAI Call
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
      max_tokens: 600,
    });

    const aiResponse = completion.choices[0].message.content;

    // 6. Save to DB & Award Coin
    await db.addMessage(finalUserId, 'user', message);
    await db.addMessage(finalUserId, 'assistant', aiResponse);
    await db.addCoins(finalUserId, 1);
    const newCoinBalance = await db.getCoins(finalUserId);

    res.json({
      message: aiResponse,
      coins: newCoinBalance,
      isSafetyResponse: false
    });

  } catch (error) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

/**
 * GET /api/user/:userId
 * Get user stats (coins)
 */
app.get('/api/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const coins = await db.getCoins(userId);
    res.json({ coins });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * GET /api/history/:userId
 * Get chat history
 */
app.get('/api/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const history = await db.getLastConversations(userId, 20); // Get last 20 messages
    res.json({ history });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Fitness Companion Chatbot API running on http://localhost:${PORT}`);
});

