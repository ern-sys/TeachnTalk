import React from 'react';
import ResizableVideo from './ResizableVideo';
import './VideoSidebar.css';

const VideoSidebar = ({
  localVideoRef,
  remoteStreams,
  userName,
  isVideoEnabled,
  isAudioEnabled,
  localStream,
  conferenceType
}) => {
  const remoteVideoRefs = React.useRef(new Map());
  const totalParticipants = 1 + remoteStreams.size;
  const isGroupClass = conferenceType?.type === 'group-class';
  const isAcademyPack = conferenceType?.type === 'academy-pack';

  // For group classes and academy packs, show grid layout
  if (isGroupClass || isAcademyPack) {
    return (
      <div className="video-sidebar-grid">
        {Array.from(remoteStreams.entries()).map(([socketId, stream]) => {
          if (!remoteVideoRefs.current.has(socketId)) {
            remoteVideoRefs.current.set(socketId, React.createRef());
          }
          const remoteVideoRef = remoteVideoRefs.current.get(socketId);
          return (
            <div key={socketId} className="video-sidebar-grid-item">
              <ResizableVideo
                videoRef={remoteVideoRef}
                userName="Participant"
                isVideoEnabled={true}
                isAudioEnabled={true}
                isLocal={false}
                stream={stream}
              />
            </div>
          );
        })}
        <div className="video-sidebar-grid-item local">
          <ResizableVideo
            videoRef={localVideoRef}
            userName={userName}
            isVideoEnabled={isVideoEnabled}
            isAudioEnabled={isAudioEnabled}
            isLocal={true}
            stream={localStream}
          />
        </div>
      </div>
    );
  }

  // For 1-on-1, show vertical list
  return (
    <div className="video-sidebar">
      {Array.from(remoteStreams.entries()).map(([socketId, stream]) => {
        if (!remoteVideoRefs.current.has(socketId)) {
          remoteVideoRefs.current.set(socketId, React.createRef());
        }
        const remoteVideoRef = remoteVideoRefs.current.get(socketId);
        return (
          <div key={socketId} className="video-sidebar-item">
            <ResizableVideo
              videoRef={remoteVideoRef}
              userName="Student"
              isVideoEnabled={true}
              isAudioEnabled={true}
              isLocal={false}
              stream={stream}
            />
          </div>
        );
      })}
      <div className="video-sidebar-item local">
        <ResizableVideo
          videoRef={localVideoRef}
          userName={userName}
          isVideoEnabled={isVideoEnabled}
          isAudioEnabled={isAudioEnabled}
          isLocal={true}
          stream={localStream}
        />
      </div>
    </div>
  );
};

export default VideoSidebar;

