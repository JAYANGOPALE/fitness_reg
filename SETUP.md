# Quick Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Expo CLI (installed globally or via npx)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3000
```

**Important**: Never commit your `.env` file to version control!

### 3. Start the Backend Server

In one terminal window:

```bash
npm run server
```

You should see:
```
🚀 Fitness Companion Chatbot API running on http://localhost:3000
📝 Health check: http://localhost:3000/api/health
```

### 4. Start the Frontend (Expo)

In another terminal window:

```bash
npm start
```

Then:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app (for physical devices)

### 5. Test the Connection

1. The app should start on the Welcome screen
2. Select a personality type (A, B, or C)
3. Click "Start Chat"
4. Send a test message

## Troubleshooting

### Backend won't start

- Check if port 3000 is already in use
- Verify your `.env` file exists and has a valid `OPENAI_API_KEY`
- Make sure all dependencies are installed: `npm install`

### Frontend can't connect to backend

**For iOS Simulator:**
- Use `http://localhost:3000` (default)

**For Android Emulator:**
- The code automatically uses `http://10.0.2.2:3000`
- If it doesn't work, check `services/api.ts`

**For Physical Devices:**
- Find your computer's local IP address:
  - Windows: `ipconfig` (look for IPv4 Address)
  - Mac/Linux: `ifconfig` or `ip addr`
- Update `services/api.ts` to use your IP: `http://YOUR_IP:3000`
- Make sure your phone and computer are on the same WiFi network

### OpenAI API Errors

- Verify your API key is correct
- Check your OpenAI account has credits/billing set up
- Ensure you're using a valid model (default: `gpt-4o-mini`)

## Development Tips

1. **Changing API URL**: Edit `services/api.ts` and modify the `getApiBaseUrl()` function
2. **Testing Different Personalities**: Each personality type (A, B, C) has a different coaching style
3. **Days Used**: Currently hardcoded to 0. In production, this would come from user data/storage
4. **Lifestyle Data**: Currently using dummy data (4200 steps, 25 min exercise, 5.5 hrs sleep)

## Next Steps

- Implement user authentication
- Add persistent storage for chat history (SQLite)
- Connect real lifestyle data from health apps
- Track actual `daysUsed` from user registration date
- Add more sophisticated safety checks
- Implement user preferences storage

