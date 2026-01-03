# Video Conference Application

A modern video conference application similar to Zoom and Google Meet, built with React and Node.js using WebRTC for peer-to-peer video/audio communication.

## Features

- ✅ **Video/Audio Communication**: Real-time video and audio streaming between participants
- ✅ **Screen Sharing**: Share your screen with other participants
- ✅ **Mute/Unmute Controls**: Toggle your microphone and camera
- ✅ **Chat**: Real-time text messaging during meetings
- ✅ **Participant Management**: See who's in the meeting
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Easy to Use**: Simple interface similar to Zoom/Google Meet

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser with WebRTC support (Chrome, Firefox, Safari, Edge)

## Installation

1. Install all dependencies:
```bash
npm run install-all
```

Or manually:
```bash
npm install
cd client
npm install
cd ..
```

## Running the Application

### Development Mode

Run both server and client concurrently:
```bash
npm run dev
```

Or run them separately:

**Terminal 1 - Server:**
```bash
npm run server
```

**Terminal 2 - Client:**
```bash
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Usage

1. **Start the application** (see above)

2. **Join a meeting:**
   - Enter a Room ID (e.g., "meeting-123")
   - Enter your name
   - Click "Join Meeting"

3. **Invite others:**
   - Share the Room ID with others
   - They can join using the same Room ID

4. **Controls:**
   - **Microphone button**: Mute/unmute your audio
   - **Camera button**: Turn video on/off
   - **Screen share button**: Share your screen
   - **Chat button**: Open/close chat panel
   - **Leave button**: Exit the meeting

## Features in Detail

### Video/Audio
- Automatic camera and microphone access
- Real-time peer-to-peer communication
- Visual indicators for muted participants

### Screen Sharing
- Click the screen share button to start sharing
- Click again or stop sharing from your browser to stop
- Automatically switches back to camera view

### Chat
- Real-time messaging
- Shows message author and timestamp
- Your messages appear on the right side

### Participant Management
- See the number of participants in the header
- Each participant appears in the video grid
- Automatic layout adjustment based on participant count

## Technology Stack

- **Frontend**: React, Socket.io-client, WebRTC API
- **Backend**: Node.js, Express, Socket.io
- **Styling**: CSS3 with modern design

## Browser Permissions

The application requires:
- Camera access
- Microphone access
- Screen sharing permissions (when using screen share)

Make sure to allow these permissions when prompted by your browser.

## Troubleshooting

### Camera/Microphone not working
- Check browser permissions
- Ensure no other application is using the camera/microphone
- Try refreshing the page

### Can't see other participants
- Check your internet connection
- Ensure both users are in the same room
- Check browser console for errors

### Screen sharing not working
- Ensure you're using a supported browser
- Check browser permissions for screen sharing
- Some browsers require HTTPS for screen sharing (localhost works for development)

## Production Deployment

For production deployment:

1. Build the React app:
```bash
npm run build
```

2. Set environment variables:
- `PORT`: Server port (default: 5000)
- `REACT_APP_SOCKET_URL`: Socket server URL

3. Deploy both server and client build

**Note**: For production, you'll need:
- HTTPS (required for screen sharing in most browsers)
- A proper STUN/TURN server configuration for better connectivity

## License

MIT


