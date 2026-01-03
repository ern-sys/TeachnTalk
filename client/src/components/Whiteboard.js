import React, { useRef, useEffect, useState, useCallback } from 'react';
import { FaFile, FaTimes } from 'react-icons/fa';
import './Whiteboard.css';

const Whiteboard = ({ currentPage, totalPages, onPageChange, socket, isTeacher, uploadedFile }) => {
  const canvasRef = useRef(null);
  const annotationCanvasRef = useRef(null);
  const fileContainerRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#ff0000'); // Red for annotations
  const [lineWidth, setLineWidth] = useState(3);
  const [drawings, setDrawings] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [textPosition, setTextPosition] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [pdfPage, setPdfPage] = useState(1);
  const [showFile, setShowFile] = useState(false);

  // Handle file display - automatically show when file is uploaded
  useEffect(() => {
    if (uploadedFile) {
      // Revoke old URL if exists
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
      
      const url = URL.createObjectURL(uploadedFile);
      setFileUrl(url);
      
      if (uploadedFile.type === 'application/pdf') {
        setFileType('pdf');
        setPdfPage(1);
      } else if (uploadedFile.type.includes('powerpoint') || uploadedFile.name.toLowerCase().endsWith('.ppt') || uploadedFile.name.toLowerCase().endsWith('.pptx')) {
        setFileType('ppt');
      } else if (uploadedFile.type.includes('video')) {
        setFileType('video');
      } else if (uploadedFile.type.includes('image')) {
        setFileType('image');
      }
      setShowFile(true);
      setDrawings([]); // Clear annotations when new file is loaded
    }

    return () => {
      // Cleanup will be handled when component unmounts or file changes
    };
  }, [uploadedFile]);

  // Setup annotation canvas
  useEffect(() => {
    const annotationCanvas = annotationCanvasRef.current;
    if (!annotationCanvas || !showFile) return;

    const updateCanvasSize = () => {
      const container = annotationCanvas.parentElement;
      if (container) {
        const rect = container.getBoundingClientRect();
        annotationCanvas.width = rect.width;
        annotationCanvas.height = rect.height;
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    
    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [showFile, fileUrl]);

  // Redraw annotations
  useEffect(() => {
    const annotationCanvas = annotationCanvasRef.current;
    if (!annotationCanvas) return;

    const ctx = annotationCanvas.getContext('2d');
    ctx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);

    drawings.forEach(drawing => {
      if (drawing.type === 'draw') {
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
        drawing.points.forEach(point => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      } else if (drawing.type === 'text') {
        ctx.fillStyle = drawing.color;
        ctx.font = `${drawing.fontSize}px Arial`;
        ctx.fillText(drawing.text, drawing.x, drawing.y);
      } else if (drawing.type === 'shape') {
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.width;
        if (drawing.shape === 'circle') {
          ctx.beginPath();
          const radius = Math.sqrt(
            Math.pow(drawing.endX - drawing.startX, 2) +
            Math.pow(drawing.endY - drawing.startY, 2)
          );
          ctx.arc(drawing.startX, drawing.startY, radius, 0, 2 * Math.PI);
          ctx.stroke();
        } else if (drawing.shape === 'rectangle') {
          ctx.strokeRect(
            drawing.startX,
            drawing.startY,
            drawing.endX - drawing.startX,
            drawing.endY - drawing.startY
          );
        }
      }
    });
  }, [drawings]);

  // Redraw main canvas (for blank board mode)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || showFile) return;

    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth - 32;
      canvas.height = container.clientHeight - 32;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawings.forEach(drawing => {
      if (drawing.type === 'draw') {
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
        drawing.points.forEach(point => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      } else if (drawing.type === 'text') {
        ctx.fillStyle = drawing.color;
        ctx.font = `${drawing.fontSize}px Arial`;
        ctx.fillText(drawing.text, drawing.x, drawing.y);
      } else if (drawing.type === 'shape') {
        ctx.strokeStyle = drawing.color;
        ctx.lineWidth = drawing.width;
        if (drawing.shape === 'circle') {
          ctx.beginPath();
          const radius = Math.sqrt(
            Math.pow(drawing.endX - drawing.startX, 2) +
            Math.pow(drawing.endY - drawing.startY, 2)
          );
          ctx.arc(drawing.startX, drawing.startY, radius, 0, 2 * Math.PI);
          ctx.stroke();
        } else if (drawing.shape === 'rectangle') {
          ctx.strokeRect(
            drawing.startX,
            drawing.startY,
            drawing.endX - drawing.startX,
            drawing.endY - drawing.startY
          );
        }
      }
    });
  }, [drawings, showFile]);

  const getCoordinates = (e) => {
    const targetCanvas = showFile ? annotationCanvasRef.current : canvasRef.current;
    if (!targetCanvas) return { x: 0, y: 0 };
    const rect = targetCanvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e) => {
    if (tool === 'text') {
      const coords = getCoordinates(e);
      setTextPosition(coords);
      return;
    }
    setIsDrawing(true);
    const coords = getCoordinates(e);
    const newDrawing = {
      type: tool === 'eraser' ? 'draw' : tool === 'pen' ? 'draw' : 'shape',
      shape: tool === 'circle' ? 'circle' : tool === 'rectangle' ? 'rectangle' : null,
      color: tool === 'eraser' ? 'rgba(255,255,255,0.9)' : color,
      width: tool === 'eraser' ? lineWidth * 3 : lineWidth,
      points: [coords],
      startX: coords.x,
      startY: coords.y,
      endX: coords.x,
      endY: coords.y
    };
    setDrawings([...drawings, newDrawing]);
  };

  const draw = (e) => {
    if (!isDrawing || tool === 'text') return;

    const coords = getCoordinates(e);
    const lastDrawing = drawings[drawings.length - 1];

    if (tool === 'pen' || tool === 'eraser') {
      lastDrawing.points.push(coords);
      setDrawings([...drawings.slice(0, -1), lastDrawing]);
    } else if (tool === 'circle' || tool === 'rectangle') {
      lastDrawing.endX = coords.x;
      lastDrawing.endY = coords.y;
      setDrawings([...drawings.slice(0, -1), lastDrawing]);
    }

    if (socket && isTeacher) {
      socket.emit('whiteboard-draw', {
        drawing: lastDrawing,
        page: currentPage
      });
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleTextSubmit = () => {
    if (currentText && textPosition) {
      const newText = {
        type: 'text',
        text: currentText,
        x: textPosition.x,
        y: textPosition.y,
        color: color,
        fontSize: 20
      };
      setDrawings([...drawings, newText]);
      setCurrentText('');
      setTextPosition(null);

      if (socket && isTeacher) {
        socket.emit('whiteboard-draw', {
          drawing: newText,
          page: currentPage
        });
      }
    }
  };

  const clearCanvas = () => {
    setDrawings([]);
    if (socket && isTeacher) {
      socket.emit('whiteboard-clear', { page: currentPage });
    }
  };

  const handleCloseFile = () => {
    setShowFile(false);
    setDrawings([]);
    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
      setFileUrl(null);
    }
  };

  const handleShowFile = () => {
    if (uploadedFile && fileUrl) {
      setShowFile(true);
    }
  };

  useEffect(() => {
    if (socket) {
      socket.on('whiteboard-draw', (data) => {
        if (data.page === currentPage) {
          setDrawings(prev => [...prev, data.drawing]);
        }
      });

      socket.on('whiteboard-clear', (data) => {
        if (data.page === currentPage) {
          setDrawings([]);
        }
      });
    }
  }, [socket, currentPage]);

  return (
    <div className="whiteboard-container">
      <div className="whiteboard-toolbar">
        <div className="tool-group">
          <button
            className={`tool-btn ${tool === 'pen' ? 'active' : ''}`}
            onClick={() => setTool('pen')}
            title="Pen"
          >
            ✏️
          </button>
          <button
            className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
            onClick={() => setTool('eraser')}
            title="Eraser"
          >
            🧹
          </button>
          <button
            className={`tool-btn ${tool === 'text' ? 'active' : ''}`}
            onClick={() => setTool('text')}
            title="Text"
          >
            T
          </button>
          <button
            className={`tool-btn ${tool === 'circle' ? 'active' : ''}`}
            onClick={() => setTool('circle')}
            title="Circle"
          >
            ⭕
          </button>
          <button
            className={`tool-btn ${tool === 'rectangle' ? 'active' : ''}`}
            onClick={() => setTool('rectangle')}
            title="Rectangle"
          >
            ▭
          </button>
        </div>
        <div className="tool-group">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            title="Color"
            className="color-picker"
          />
          <input
            type="range"
            min="1"
            max="10"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            title="Line Width"
            className="line-width"
          />
        </div>
        <div className="tool-group">
          {uploadedFile && !showFile && (
            <button 
              className="tool-btn file-show-btn" 
              onClick={handleShowFile} 
              title="Show Uploaded File"
            >
              <FaFile /> Show File
            </button>
          )}
          {showFile && (
            <button 
              className="tool-btn file-close-btn" 
              onClick={handleCloseFile} 
              title="Close File"
            >
              <FaTimes /> Close File
            </button>
          )}
          <button className="tool-btn" onClick={clearCanvas} title="Clear Annotations">
            🗑️ Clear
          </button>
        </div>
      </div>
      <div className="whiteboard-content" ref={fileContainerRef}>
        {showFile && fileUrl ? (
          <div className="file-display-container">
            {fileType === 'pdf' && (
              <iframe
                src={`${fileUrl}#page=${pdfPage}`}
                className="file-display-iframe"
                title="PDF Viewer"
              />
            )}
            {fileType === 'image' && (
              <img
                src={fileUrl}
                alt="Uploaded"
                className="file-display-image"
              />
            )}
            {fileType === 'video' && (
              <video
                src={fileUrl}
                controls
                className="file-display-video"
                autoPlay
              />
            )}
            {fileType === 'ppt' && (
              <div className="file-display-ppt">
                <p>PowerPoint files are best viewed by downloading.</p>
                <a href={fileUrl} download={uploadedFile.name} className="download-link">
                  Download {uploadedFile.name}
                </a>
                <p className="ppt-hint">For annotation, convert PPT to PDF or use images</p>
              </div>
            )}
            <canvas
              ref={annotationCanvasRef}
              className="annotation-canvas"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
            />
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            className="whiteboard-canvas"
          />
        )}
        {textPosition && (
          <div
            className="text-input-overlay"
            style={{ left: textPosition.x, top: textPosition.y }}
          >
            <input
              type="text"
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              onBlur={handleTextSubmit}
              onKeyPress={(e) => e.key === 'Enter' && handleTextSubmit()}
              autoFocus
              placeholder="Type text..."
            />
          </div>
        )}
      </div>
      <div className="whiteboard-footer">
        {showFile && fileType === 'pdf' && (
          <>
            <button
              onClick={() => setPdfPage(Math.max(1, pdfPage - 1))}
              disabled={pdfPage <= 1}
              className="page-btn"
            >
              ← PDF
            </button>
            <span className="page-info">PDF Page: {pdfPage}</span>
          </>
        )}
        <button
          onClick={() => {
            if (currentPage > 1) {
              setDrawings([]);
              onPageChange(currentPage - 1);
            }
          }}
          disabled={currentPage <= 1}
          className="page-btn"
        >
          ←
        </button>
        <span className="page-info">{currentPage} / {totalPages}</span>
        <button
          onClick={() => {
            if (currentPage < totalPages) {
              setDrawings([]);
              onPageChange(currentPage + 1);
            }
          }}
          disabled={currentPage >= totalPages}
          className="page-btn"
        >
          →
        </button>
        {showFile && fileType === 'pdf' && (
          <>
            <button
              onClick={() => setPdfPage(pdfPage + 1)}
              className="page-btn"
            >
              PDF →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Whiteboard;
