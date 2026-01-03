import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';
import VideoGrid from './components/VideoGrid';
import Controls from './components/Controls';
import Chat from './components/Chat';
import JoinScreen from './components/JoinScreen';
import FileUpload from './components/FileUpload';
import PresentationViewer from './components/PresentationViewer';
import TeachingLayout from './components/TeachingLayout';
import ConferenceTypeSelector from './components/ConferenceTypeSelector';

const SOCKET_SERVER_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [participantCount, setParticipantCount] = useState(1);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [showPresentation, setShowPresentation] = useState(false);
  const [sharedFile, setSharedFile] = useState(null);
  const [teachingMode, setTeachingMode] = useState(true); // Default to teaching mode
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(24);
  const [conferenceType, setConferenceType] = useState(null);
  const [showTypeSelector, setShowTypeSelector] = useState(true);

  const peerConnections = useRef(new Map());
  const localVideoRef = useRef(null);
  const screenStreamRef = useRef(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (socket) {
        socket.disconnect();
      }
    };
  }, [socket, localStream]);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      setLocalStream(stream);
      // The stream will be set via the ResizableVideo component's stream prop
    } catch (error) {
      console.error('Error accessing media devices:', error);
      let errorMessage = 'Error accessing camera/microphone. ';
      if (error.name === 'NotAllowedError') {
        errorMessage += 'Please allow camera and microphone permissions in your browser settings.';
      } else if (error.name === 'NotFoundError') {
        errorMessage += 'No camera or microphone found. Please connect a device.';
      } else {
        errorMessage += 'Please check your device permissions.';
      }
      alert(errorMessage);
    }
  };

  const createPeerConnection = (socketId) => {
    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    };

    const pc = new RTCPeerConnection(configuration);
    peerConnections.current.set(socketId, pc);

    // Add local stream tracks to peer connection
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams(prev => {
        const newMap = new Map(prev);
        newMap.set(socketId, remoteStream);
        return newMap;
      });
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', {
          target: socketId,
          candidate: event.candidate
        });
      }
    };

    return pc;
  };

  const generateRoomId = () => {
    // Generate a random room ID similar to Zoom/Meet format
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let roomId = '';
    for (let i = 0; i < 9; i++) {
      if (i === 3 || i === 6) {
        roomId += '-';
      }
      roomId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return roomId;
  };

  const handleNewMeeting = async () => {
    // Auto-generate name if empty
    let finalUserName = userName.trim();
    if (!finalUserName) {
      const savedName = localStorage.getItem('videoConferenceUserName');
      if (savedName) {
        finalUserName = savedName;
        setUserName(finalUserName);
      } else {
        finalUserName = `User-${Math.floor(Math.random() * 10000)}`;
        setUserName(finalUserName);
        localStorage.setItem('videoConferenceUserName', finalUserName);
      }
    }
    
    const newRoomId = generateRoomId();
    setRoomId(newRoomId);
    
    // Auto-join the new meeting
    await handleJoinWithRoomId(newRoomId, finalUserName);
  };

  const handleJoin = async () => {
    // Auto-generate name if empty
    let finalUserName = userName.trim();
    if (!finalUserName) {
      const savedName = localStorage.getItem('videoConferenceUserName');
      if (savedName) {
        finalUserName = savedName;
        setUserName(finalUserName);
      } else {
        finalUserName = `User-${Math.floor(Math.random() * 10000)}`;
        setUserName(finalUserName);
        localStorage.setItem('videoConferenceUserName', finalUserName);
      }
    }

    // Use provided room ID or generate a new one
    const finalRoomId = roomId.trim() || generateRoomId();
    setRoomId(finalRoomId);
    
    await handleJoinWithRoomId(finalRoomId, finalUserName);
  };

  const handleJoinWithRoomId = async (roomIdToUse, userNameToUse) => {
    const newUserId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setUserId(newUserId);

    // Initialize media first
    await initializeMedia();

    // Connect to socket server
    const newSocket = io(SOCKET_SERVER_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join-room', roomIdToUse, newUserId, userNameToUse || userName);
      setIsJoined(true);
      // Ensure video plays after joining
      if (localStream && localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
        localVideoRef.current.play().catch(err => {
          console.error('Error playing local video:', err);
        });
      }
    });

    newSocket.on('existing-users', async (users) => {
      for (const user of users) {
        const pc = createPeerConnection(user.socketId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        newSocket.emit('offer', {
          target: user.socketId,
          offer: offer
        });
      }
    });

    newSocket.on('user-joined', async (user) => {
      const pc = createPeerConnection(user.socketId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      newSocket.emit('offer', {
        target: user.socketId,
        offer: offer
      });
    });

    newSocket.on('offer', async (data) => {
      const pc = peerConnections.current.get(data.sender) || createPeerConnection(data.sender);
      await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      newSocket.emit('answer', {
        target: data.sender,
        answer: answer
      });
    });

    newSocket.on('answer', async (data) => {
      const pc = peerConnections.current.get(data.sender);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
    });

    newSocket.on('ice-candidate', async (data) => {
      const pc = peerConnections.current.get(data.sender);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    });

    newSocket.on('user-left', (data) => {
      const pc = peerConnections.current.get(data.socketId);
      if (pc) {
        pc.close();
        peerConnections.current.delete(data.socketId);
      }
      setRemoteStreams(prev => {
        const newMap = new Map(prev);
        newMap.delete(data.socketId);
        return newMap;
      });
    });

    newSocket.on('participant-count', (count) => {
      setParticipantCount(count);
    });

    newSocket.on('user-action', (data) => {
      // Handle remote user actions (mute, video toggle, etc.)
      // This can be used to update UI indicators
    });

    newSocket.on('file-shared', (data) => {
      // Handle shared file from other participants
      // Convert base64 back to File object
      if (data.file && data.file.data) {
        const byteCharacters = atob(data.file.data.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: data.file.type });
        const file = new File([blob], data.file.name, { type: data.file.type });
        setSharedFile(file);
        setShowPresentation(true);
      }
    });
  };

  const handleFileSelect = (file) => {
    setUploadedFile(file);
  };

  const handleFileRemove = () => {
    setUploadedFile(null);
  };

  const handleShareFile = () => {
    if (uploadedFile && socket) {
      // Convert file to base64 for sharing
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileData = {
          name: uploadedFile.name,
          type: uploadedFile.type,
          size: uploadedFile.size,
          data: e.target.result
        };
        socket.emit('share-file', {
          roomId: roomId,
          file: fileData
        });
        setSharedFile(uploadedFile);
        setShowPresentation(true);
      };
      reader.readAsDataURL(uploadedFile);
    }
  };

  const handleClosePresentation = () => {
    setShowPresentation(false);
    setSharedFile(null);
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoEnabled;
        setIsVideoEnabled(!isVideoEnabled);
        if (socket) {
          socket.emit('user-action', {
            action: 'video',
            value: !isVideoEnabled
          });
        }
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isAudioEnabled;
        setIsAudioEnabled(!isAudioEnabled);
        if (socket) {
          socket.emit('user-action', {
            action: 'audio',
            value: !isAudioEnabled
          });
        }
      }
    }
  };

  const handleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        screenStreamRef.current = screenStream;

        // Replace video track in all peer connections
        const videoTrack = screenStream.getVideoTracks()[0];
        peerConnections.current.forEach((pc) => {
          const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });

        // Update local video
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        setIsScreenSharing(true);
        if (socket) {
          socket.emit('screen-share-start');
        }

        // Handle screen share end
        videoTrack.onended = () => {
          handleStopScreenShare();
        };
      } else {
        handleStopScreenShare();
      }
    } catch (error) {
      console.error('Error sharing screen:', error);
    }
  };

  const handleStopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }

    // Restore camera track
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      peerConnections.current.forEach((pc) => {
        const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
        if (sender && videoTrack) {
          sender.replaceTrack(videoTrack);
        }
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
      }
    }

    setIsScreenSharing(false);
    if (socket) {
      socket.emit('screen-share-stop');
    }
  };

  const handleLeave = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
    }
    peerConnections.current.forEach(pc => pc.close());
    peerConnections.current.clear();
    if (socket) {
      socket.disconnect();
    }
    setRemoteStreams(new Map());
    setIsJoined(false);
    setRoomId('');
    setUserName('');
    setUserId('');
    setSocket(null);
    setLocalStream(null);
  };

  const handleConferenceTypeSelect = (type, subOption = null) => {
    setConferenceType({ type, subOption });
    setShowTypeSelector(false);
  };

  if (showTypeSelector && !isJoined) {
    return (
      <ConferenceTypeSelector onSelectType={handleConferenceTypeSelect} />
    );
  }

  if (!isJoined) {
    return (
      <JoinScreen
        roomId={roomId}
        userName={userName}
        setRoomId={setRoomId}
        setUserName={setUserName}
        onJoin={handleJoin}
        onNewMeeting={handleNewMeeting}
      />
    );
  }

  return (
    <div className="app">
      <div className="app-header">
        <div className="room-info">
          <h2>Room: {roomId}</h2>
          <span className="participant-count">{participantCount} participant{participantCount !== 1 ? 's' : ''}</span>
        </div>
      </div>
      <div className="app-content">
        {teachingMode ? (
          <TeachingLayout
            localVideoRef={localVideoRef}
            remoteStreams={remoteStreams}
            userName={userName}
            isVideoEnabled={isVideoEnabled}
            isAudioEnabled={isAudioEnabled}
            localStream={localStream}
            socket={socket}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            userId={userId}
            uploadedFile={uploadedFile}
            onFileSelect={handleFileSelect}
            onFileRemove={handleFileRemove}
            conferenceType={conferenceType}
          />
        ) : (
          <>
            <VideoGrid
              localVideoRef={localVideoRef}
              remoteStreams={remoteStreams}
              userName={userName}
              isVideoEnabled={isVideoEnabled}
              isAudioEnabled={isAudioEnabled}
              localStream={localStream}
            />
            {showChat && (
              <Chat socket={socket} userName={userName} userId={userId} />
            )}
          </>
        )}
      </div>
      <Controls
        isVideoEnabled={isVideoEnabled}
        isAudioEnabled={isAudioEnabled}
        isScreenSharing={isScreenSharing}
        showChat={showChat}
        hasFile={!!uploadedFile}
        onToggleVideo={toggleVideo}
        onToggleAudio={toggleAudio}
        onScreenShare={handleScreenShare}
        onToggleChat={() => setShowChat(!showChat)}
        onShareFile={handleShareFile}
        onToggleTeachingMode={() => setTeachingMode(!teachingMode)}
        teachingMode={teachingMode}
        onLeave={handleLeave}
      />
      {showPresentation && (sharedFile || uploadedFile) && (
        <PresentationViewer
          file={sharedFile || uploadedFile}
          onClose={handleClosePresentation}
          onShare={handleShareFile}
        />
      )}
    </div>
  );
}

export default App;

