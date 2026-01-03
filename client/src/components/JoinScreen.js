import React, { useState, useEffect } from 'react';
import { FaVideo, FaSignInAlt, FaCopy, FaCheck, FaUser } from 'react-icons/fa';
import './JoinScreen.css';

const JoinScreen = ({ roomId, userName, setRoomId, setUserName, onJoin, onNewMeeting }) => {
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tempRoomId, setTempRoomId] = useState('');

  // Auto-generate a name if not provided
  useEffect(() => {
    if (!userName) {
      const savedName = localStorage.getItem('videoConferenceUserName');
      if (savedName) {
        setUserName(savedName);
      } else {
        // Generate a random user name
        const randomName = `User-${Math.floor(Math.random() * 10000)}`;
        setUserName(randomName);
        localStorage.setItem('videoConferenceUserName', randomName);
      }
    }
  }, [userName, setUserName]);

  const handleNewMeetingClick = () => {
    // Auto-generate name if empty
    if (!userName.trim()) {
      const randomName = `User-${Math.floor(Math.random() * 10000)}`;
      setUserName(randomName);
      localStorage.setItem('videoConferenceUserName', randomName);
    }
    onNewMeeting();
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!tempRoomId.trim()) {
      alert('Please enter a Room ID');
      return;
    }
    const finalRoomId = tempRoomId.trim().toUpperCase();
    setRoomId(finalRoomId);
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
    // Small delay to show the room ID card before joining
    setTimeout(() => {
      onJoin();
    }, 100);
  };

  const handleCopyRoomId = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setUserName(newName);
    if (newName.trim()) {
      localStorage.setItem('videoConferenceUserName', newName);
    }
  };

  return (
    <div className="join-screen">
      <div className="join-background">
        <div className="background-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>
      
      <div className="join-container">
        <div className="join-logo">
          <div className="logo-icon">
            <FaVideo />
          </div>
          <h1>Video Conference</h1>
          <p>Connect with anyone, anywhere</p>
        </div>

        {!showJoinForm ? (
          <div className="join-options">
            <button 
              className="option-button new-meeting-option"
              onClick={handleNewMeetingClick}
            >
              <div className="option-icon">
                <FaVideo />
              </div>
              <div className="option-content">
                <h3>New Meeting</h3>
                <p>Start an instant meeting</p>
              </div>
              <div className="option-arrow">→</div>
            </button>

            <div className="divider">
              <span>or</span>
            </div>

            <button 
              className="option-button join-meeting-option"
              onClick={() => setShowJoinForm(true)}
            >
              <div className="option-icon">
                <FaSignInAlt />
              </div>
              <div className="option-content">
                <h3>Join Meeting</h3>
                <p>Enter a Room ID to join</p>
              </div>
              <div className="option-arrow">→</div>
            </button>
          </div>
        ) : (
          <div className="join-form-container">
            <button 
              className="back-button"
              onClick={() => {
                setShowJoinForm(false);
                setTempRoomId('');
              }}
            >
              ← Back
            </button>
            
            <form onSubmit={handleJoinSubmit} className="join-form">
              <div className="form-group">
                <label htmlFor="roomId">
                  <FaSignInAlt className="label-icon" />
                  Room ID
                </label>
                <input
                  type="text"
                  id="roomId"
                  value={tempRoomId}
                  onChange={(e) => setTempRoomId(e.target.value.toUpperCase())}
                  placeholder="Enter Room ID (e.g., ABC-123-XYZ)"
                  autoComplete="off"
                  autoFocus
                  maxLength={11}
                />
              </div>

              <div className="form-group optional">
                <label htmlFor="userName">
                  <FaUser className="label-icon" />
                  Your Name <span className="optional-text">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="userName"
                  value={userName}
                  onChange={handleNameChange}
                  placeholder="Enter your name"
                  autoComplete="name"
                />
              </div>

              <button type="submit" className="join-submit-button">
                Join Meeting
              </button>
            </form>
          </div>
        )}

        {roomId && (
          <div className="room-id-card">
            <div className="room-id-header">
              <h4>Your Meeting Room</h4>
            </div>
            <div className="room-id-content">
              <div className="room-id-value">
                <code>{roomId}</code>
              </div>
              <button 
                className="copy-room-button" 
                onClick={handleCopyRoomId}
                title="Copy Room ID"
              >
                {copied ? (
                  <>
                    <FaCheck /> Copied!
                  </>
                ) : (
                  <>
                    <FaCopy /> Copy
                  </>
                )}
              </button>
            </div>
            <p className="room-id-hint">Share this Room ID with others to invite them</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinScreen;
