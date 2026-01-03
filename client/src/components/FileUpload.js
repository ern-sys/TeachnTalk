import React, { useRef, useState } from 'react';
import { FaFilePdf, FaFilePowerpoint, FaFileVideo, FaTimes, FaUpload } from 'react-icons/fa';
import './FileUpload.css';

const FileUpload = ({ onFileSelect, onFileRemove, currentFile }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const acceptedTypes = {
    'application/pdf': { icon: FaFilePdf, color: '#e53e3e', label: 'PDF' },
    'application/vnd.ms-powerpoint': { icon: FaFilePowerpoint, color: '#f56565', label: 'PPT' },
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': { icon: FaFilePowerpoint, color: '#f56565', label: 'PPTX' },
    'video/mp4': { icon: FaFileVideo, color: '#4299e1', label: 'MP4' },
    'video/webm': { icon: FaFileVideo, color: '#4299e1', label: 'WEBM' },
    'video/quicktime': { icon: FaFileVideo, color: '#4299e1', label: 'MOV' },
    'image/jpeg': { icon: FaFilePdf, color: '#4caf50', label: 'JPG' },
    'image/jpg': { icon: FaFilePdf, color: '#4caf50', label: 'JPG' },
    'image/png': { icon: FaFilePdf, color: '#4caf50', label: 'PNG' },
    'image/gif': { icon: FaFilePdf, color: '#4caf50', label: 'GIF' },
    'image/webp': { icon: FaFilePdf, color: '#4caf50', label: 'WEBP' }
  };

  const handleFileSelect = (file) => {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();
    const isAccepted = acceptedTypes[fileType] || 
      fileName.endsWith('.pdf') || 
      fileName.endsWith('.ppt') || 
      fileName.endsWith('.pptx') ||
      fileName.endsWith('.jpg') ||
      fileName.endsWith('.jpeg') ||
      fileName.endsWith('.png') ||
      fileName.endsWith('.gif') ||
      fileName.endsWith('.webp');
    
    if (isAccepted) {
      onFileSelect(file);
    } else {
      alert('Please upload a PDF, PPT, PPTX, image (JPG, PNG, GIF, WEBP), or video file (MP4, WEBM, MOV)');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const getFileIcon = (file) => {
    if (!file) return null;
    const fileType = file.type;
    const IconComponent = acceptedTypes[fileType]?.icon || FaFilePdf;
    const color = acceptedTypes[fileType]?.color || '#667eea';
    return <IconComponent style={{ color }} />;
  };

  return (
    <div className="file-upload-container">
      {currentFile ? (
        <div className="file-preview-compact">
          <div className="file-info-compact">
            {getFileIcon(currentFile)}
            <span className="file-name-compact" title={currentFile.name}>
              {currentFile.name.length > 20 ? currentFile.name.substring(0, 20) + '...' : currentFile.name}
            </span>
          </div>
          <button
            className="remove-file-button-compact"
            onClick={() => {
              onFileRemove();
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            }}
            title="Remove file"
          >
            <FaTimes />
          </button>
        </div>
      ) : (
        <button
          className={`file-upload-button ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <FaUpload className="upload-icon-button" />
          <span className="upload-text-button">Upload File</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.ppt,.pptx,.mp4,.webm,.mov,.jpg,.jpeg,.png,.gif,.webp"
            onChange={handleInputChange}
            style={{ display: 'none' }}
          />
        </button>
      )}
    </div>
  );
};

export default FileUpload;

