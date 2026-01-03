import React, { useRef, useState, useEffect } from 'react';
import './ResizableVideo.css';

const ResizableVideo = ({ videoRef, userName, isVideoEnabled, isAudioEnabled, isLocal = false, onResize, stream }) => {
  const containerRef = useRef(null);
  const internalVideoRef = useRef(null);
  const [isResizing, setIsResizing] = useState(false);
  const [size, setSize] = useState({ width: 'auto', height: 'auto' });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  // Use internal ref and sync with external ref
  useEffect(() => {
    if (videoRef) {
      if (typeof videoRef === 'function') {
        videoRef(internalVideoRef.current);
      } else if (videoRef.current !== undefined) {
        videoRef.current = internalVideoRef.current;
      }
    }
  }, [videoRef]);

  // Set stream when available
  useEffect(() => {
    const videoElement = internalVideoRef.current;
    if (videoElement) {
      if (stream) {
        // Only set if different to avoid unnecessary updates
        if (videoElement.srcObject !== stream) {
          videoElement.srcObject = stream;
        }
        // Ensure video plays
        videoElement.play().catch(err => {
          console.error('Error playing video:', err);
        });
      } else if (videoElement.srcObject) {
        // Clear if stream is removed
        videoElement.srcObject = null;
      }
    }
  }, [stream]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizing) {
        const container = containerRef.current;
        if (container) {
          const rect = container.getBoundingClientRect();
          const newWidth = e.clientX - rect.left;
          const newHeight = e.clientY - rect.top;
          
          if (newWidth > 200 && newHeight > 150) {
            setSize({ width: `${newWidth}px`, height: `${newHeight}px` });
            if (onResize) onResize({ width: newWidth, height: newHeight });
          }
        }
      } else if (isDragging) {
        const deltaX = e.clientX - dragStartPos.current.x;
        const deltaY = e.clientY - dragStartPos.current.y;
        setPosition(prev => ({
          x: prev.x + deltaX,
          y: prev.y + deltaY
        }));
        dragStartPos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setIsDragging(false);
    };

    if (isResizing || isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, isDragging, onResize]);

  const handleResizeStart = (e) => {
    e.stopPropagation();
    setIsResizing(true);
  };

  const handleDragStart = (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <div
      ref={containerRef}
      className={`resizable-video ${isLocal ? 'local' : 'remote'}`}
      style={{
        width: size.width,
        height: size.height,
        transform: `translate(${position.x}px, ${position.y}px)`
      }}
      onMouseDown={handleDragStart}
    >
      <video
        ref={internalVideoRef}
        autoPlay
        muted={isLocal}
        playsInline
        className="resizable-video-element"
      />
      <div className="resizable-video-overlay">
        <div className="resizable-video-info">
          <span className="resizable-video-name">{userName} {isLocal && '(You)'}</span>
          <div className="resizable-video-status">
            {!isVideoEnabled && <span className="status-badge" title="Video off">📹</span>}
            {!isAudioEnabled && <span className="status-badge" title="Muted">🔇</span>}
          </div>
        </div>
      </div>
      {!isVideoEnabled && (
        <div className="resizable-video-placeholder">
          <div className="resizable-avatar">{userName.charAt(0).toUpperCase()}</div>
        </div>
      )}
      <div
        className="resize-handle"
        onMouseDown={handleResizeStart}
        title="Drag to resize"
      />
    </div>
  );
};

export default ResizableVideo;

