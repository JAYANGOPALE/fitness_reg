# Adaptive Fitness Companion Chatbot

A React Native (Expo) mobile app with a Node.js backend that provides personalized fitness coaching through an AI chatbot. The chatbot dynamically adapts its personality and coaching style based on user data, time context, and lifestyle metrics.

## 🧠 AI Prompt Composition & Behavior

The core of this application is the adaptive `buildSystemPrompt` function in `server.js`. The AI's behavior is dynamically constructed using a layered approach:

### 1. Personality Layer
Defines the "voice" of the AI.
- **Type A (Encouragement Seeker):** "Be highly supportive... Use emojis... Celebrate small wins."
- **Type B (Creative Explorer):** "Be fun, playful... Suggest non-traditional workouts... Avoid rigid structures."
- **Type C (Goal Finisher):** "Be concise, data-driven... Use checklists... Focus on efficiency."

### 2. Usage Duration Layer (Coaching Evolution)
Defines the "relationship depth" based on `daysUsed`.
- **0-3 Days (Empathetic Listener):** "Allow user to vent... Do NOT provide instant fixes... Focus on trust."
- **4-8 Days (Friendly Companion):** "Provide short, practical remedies... Balance listening with advice."
- **9+ Days (Strict Coach):** "Provide specific, actionable guidance immediately... Hold user accountable."

### 3. Lifestyle Context Layer
Injects raw data and derived insights.
- **Data:** Steps, Exercise Minutes, Sleep Hours.
- **Derived Logic:**
  - If `sleep < 6h`: "Context: User is sleep deprived. Prioritize rest."
  - If `steps < 3000`: "Context: Low activity. Suggest simple movement hacks."

### 4. RAG-lite (Knowledge Base)
Before generating a response, the system checks a local `faq.json`. If a strong keyword match is found (e.g., "warm up"), the verified answer is injected into the prompt context to ensure accuracy while maintaining the persona.

---

## Features

- **Three Personality Types**: Choose between Type A, B, or C.
- **Adaptive Coaching**: Evolves from empathetic listener to strict coach over time.
- **Gamification**: Earn 🪙 Coins for every interaction.
- **Chat History**: Persisted locally using SQLite.
- **Safety Guardrails**: Strict medical keyword detection (client & server side).
- **Rich UI**: Markdown rendering for workout plans and lists.

## Tech Stack

- **Frontend**: React Native (Expo Managed Workflow), TypeScript
- **Backend**: Node.js + Express
- **Database**: SQLite (local `fitness_chat.db`)
- **AI**: OpenAI GPT-4o-mini

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Backend Setup

1. Create a `.env` file in the root directory (copied from `.env.example`). You will need to add your OpenAI API key:
```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

2. Start the backend server:
```bash
npm run server
```

The server will run on `http://localhost:3000` and initialize the SQLite database automatically.

### 3. Frontend Setup

The app automatically attempts to connect to your computer's IP address (for physical devices) or `10.0.2.2` (for Android Emulator).

**Optional:** To force a specific API URL, set it in your `.env` file:
```env
EXPO_PUBLIC_API_BASE_URL=http://your-ip-address:3000
```

1. Start the Expo app:
```bash
npm start
```

2. Scan the QR code with Expo Go (Android/iOS).

## API Endpoints

### POST /api/chat
Send a message. Returns AI response and updated coin balance.

### GET /api/history/:userId
Fetch conversation history.

### GET /api/user/:userId
Fetch user stats (coins).

## License

Private project - All rights reserved
