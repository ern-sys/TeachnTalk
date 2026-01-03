# Quick Start Guide

## Installation (One-time setup)

```bash
# Install all dependencies
npm run install-all
```

This will install dependencies for both the server and client.

## Running the Application

### Option 1: Run both together (Recommended)
```bash
npm run dev
```

### Option 2: Run separately

**Terminal 1 - Start the server:**
```bash
npm run server
```

**Terminal 2 - Start the client:**
```bash
npm run client
```

## Using the Application

1. Open your browser to `http://localhost:3000`
2. Enter a Room ID (e.g., "meeting-123")
3. Enter your name
4. Click "Join Meeting"
5. Share the Room ID with others to invite them

## Features Available

- 🎥 **Video/Audio**: Automatic camera and microphone access
- 🔇 **Mute/Unmute**: Toggle audio and video with buttons
- 📺 **Screen Share**: Share your screen with participants
- 💬 **Chat**: Real-time messaging during meetings
- 👥 **Participants**: See who's in the meeting

## Troubleshooting

- **Camera/Mic not working**: Check browser permissions
- **Can't see others**: Make sure both users are in the same room
- **Screen share not working**: Ensure you're using a modern browser

## Browser Support

Works best on:
- Chrome/Edge (recommended)
- Firefox
- Safari

Make sure to allow camera, microphone, and screen sharing permissions when prompted.


