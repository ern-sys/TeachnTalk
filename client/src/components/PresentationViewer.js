import React, { useState, useRef, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight, FaTimes, FaExpand, FaCompress } from 'react-icons/fa';
import './PresentationViewer.css';

const PresentationViewer = ({ file, onClose, onShare }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const iframeRef = useRef(null);
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setFileUrl(url);
      
      if (file.type === 'application/pdf') {
        setFileType('pdf');
      } else if (file.type.includes('powerpoint') || file.name.endsWith('.ppt') || file.name.endsWith('.pptx')) {
        setFileType('ppt');
      } else if (file.type.includes('video')) {
        setFileType('video');
      }
    }

    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [file]);

  const handleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (!file || !fileUrl) return null;

  return (
    <div ref={containerRef} className={`presentation-viewer ${isFullscreen ? 'fullscreen' : ''}`}>
      <div className="presentation-header">
        <div className="presentation-title">
          <span>{file.name}</span>
          {fileType === 'pdf' && (
            <span className="page-info">Page {currentPage} of {totalPages}</span>
          )}
        </div>
        <div className="presentation-controls">
          {fileType === 'pdf' && (
            <>
              <button
                className="control-btn"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                title="Previous page"
              >
                <FaChevronLeft />
              </button>
              <button
                className="control-btn"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                title="Next page"
              >
                <FaChevronRight />
              </button>
            </>
          )}
          <button
            className="control-btn"
            onClick={handleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </button>
          <button
            className="control-btn share-btn"
            onClick={onShare}
            title="Share with participants"
          >
            Share
          </button>
          <button
            className="control-btn close-btn"
            onClick={onClose}
            title="Close"
          >
            <FaTimes />
          </button>
        </div>
      </div>
      <div className="presentation-content">
        {fileType === 'pdf' && (
          <iframe
            ref={iframeRef}
            src={`${fileUrl}#page=${currentPage}`}
            className="presentation-iframe"
            title="PDF Viewer"
          />
        )}
        {fileType === 'ppt' && (
          <div className="ppt-notice">
            <p>PowerPoint files are best viewed by downloading.</p>
            <a href={fileUrl} download={file.name} className="download-btn">
              Download {file.name}
            </a>
            <p className="ppt-hint">For best experience, convert PPT to PDF or use screen sharing</p>
          </div>
        )}
        {fileType === 'video' && (
          <video
            ref={videoRef}
            src={fileUrl}
            controls
            className="presentation-video"
            autoPlay
          />
        )}
      </div>
    </div>
  );
};

export default PresentationViewer;


