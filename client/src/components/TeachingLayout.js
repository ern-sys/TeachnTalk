import React, { useState } from 'react';
import Whiteboard from './Whiteboard';
import VideoSidebar from './VideoSidebar';
import StudentProfile from './StudentProfile';
import Chat from './Chat';
import FileUpload from './FileUpload';
import './TeachingLayout.css';

const TeachingLayout = ({
  localVideoRef,
  remoteStreams,
  userName,
  isVideoEnabled,
  isAudioEnabled,
  localStream,
  socket,
  currentPage,
  totalPages,
  onPageChange,
  userId,
  uploadedFile,
  onFileSelect,
  onFileRemove,
  conferenceType
}) => {
  const [showStudentProfile, setShowStudentProfile] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const isTeacher = true; // You can make this dynamic based on user role

  return (
    <div className="teaching-layout">
      <div className="teaching-content-area">
        <Whiteboard
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          socket={socket}
          isTeacher={isTeacher}
          uploadedFile={uploadedFile}
        />
      </div>
      <div className="teaching-sidebar">
        <div className="sidebar-upload-section">
          <FileUpload
            onFileSelect={onFileSelect}
            onFileRemove={onFileRemove}
            currentFile={uploadedFile}
          />
        </div>
        <VideoSidebar
          localVideoRef={localVideoRef}
          remoteStreams={remoteStreams}
          userName={userName}
          isVideoEnabled={isVideoEnabled}
          isAudioEnabled={isAudioEnabled}
          localStream={localStream}
          conferenceType={conferenceType}
        />
        {showStudentProfile && (
          <StudentProfile />
        )}
      </div>
      {showChat && (
        <div className="teaching-chat-column">
          <Chat socket={socket} userName={userName} userId={userId} />
        </div>
      )}
    </div>
  );
};

export default TeachingLayout;

