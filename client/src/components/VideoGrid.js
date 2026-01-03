import React, { useEffect, useRef, useCallback } from 'react';
import ResizableVideo from './ResizableVideo';
import './VideoGrid.css';

const VideoGrid = ({ localVideoRef, remoteStreams, userName, isVideoEnabled, isAudioEnabled, localStream }) => {
  const remoteVideoRefs = useRef(new Map());

  const totalParticipants = 1 + remoteStreams.size;
  const gridClass = totalParticipants === 1 ? 'grid-1' :
                    totalParticipants === 2 ? 'grid-2' :
                    totalParticipants <= 4 ? 'grid-4' :
                    totalParticipants <= 9 ? 'grid-9' : 'grid-many';

  return (
    <div className={`video-grid ${gridClass}`}>
      {/* Local video */}
      <ResizableVideo
        videoRef={localVideoRef}
        userName={userName}
        isVideoEnabled={isVideoEnabled}
        isAudioEnabled={isAudioEnabled}
        isLocal={true}
        stream={localStream}
      />

      {/* Remote videos */}
      {Array.from(remoteStreams.entries()).map(([socketId, stream]) => {
        if (!remoteVideoRefs.current.has(socketId)) {
          remoteVideoRefs.current.set(socketId, React.createRef());
        }
        const remoteVideoRef = remoteVideoRefs.current.get(socketId);
        return (
          <ResizableVideo
            key={socketId}
            videoRef={remoteVideoRef}
            userName="Participant"
            isVideoEnabled={true}
            isAudioEnabled={true}
            isLocal={false}
            stream={stream}
          />
        );
      })}
    </div>
  );
};

export default VideoGrid;

