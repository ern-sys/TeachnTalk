import React from 'react';
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash, FaDesktop, FaComment, FaPhoneSlash, FaFileUpload, FaChalkboardTeacher } from 'react-icons/fa';
import './Controls.css';

const Controls = ({
  isVideoEnabled,
  isAudioEnabled,
  isScreenSharing,
  showChat,
  hasFile,
  teachingMode,
  onToggleVideo,
  onToggleAudio,
  onScreenShare,
  onToggleChat,
  onShareFile,
  onToggleTeachingMode,
  onLeave
}) => {
  return (
    <div className="controls">
      <div className="controls-center">
        <button
          className={`control-button ${isAudioEnabled ? 'active' : 'inactive'}`}
          onClick={onToggleAudio}
          title={isAudioEnabled ? 'Mute' : 'Unmute'}
        >
          {isAudioEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
        </button>
        <button
          className={`control-button ${isVideoEnabled ? 'active' : 'inactive'}`}
          onClick={onToggleVideo}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? <FaVideo /> : <FaVideoSlash />}
        </button>
        <button
          className={`control-button ${isScreenSharing ? 'active' : ''}`}
          onClick={onScreenShare}
          title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
        >
          <FaDesktop />
        </button>
        <button
          className={`control-button ${showChat ? 'active' : ''}`}
          onClick={onToggleChat}
          title={showChat ? 'Hide chat' : 'Show chat'}
        >
          <FaComment />
        </button>
        {hasFile && (
          <button
            className="control-button file-share-button"
            onClick={onShareFile}
            title="Share file with participants"
          >
            <FaFileUpload />
          </button>
        )}
        <button
          className={`control-button ${teachingMode ? 'active' : ''}`}
          onClick={onToggleTeachingMode}
          title={teachingMode ? 'Exit teaching mode' : 'Enter teaching mode'}
        >
          <FaChalkboardTeacher />
        </button>
      </div>
      <div className="controls-right">
        <button
          className="control-button leave-button"
          onClick={onLeave}
          title="Leave meeting"
        >
          <FaPhoneSlash />
        </button>
      </div>
    </div>
  );
};

export default Controls;

