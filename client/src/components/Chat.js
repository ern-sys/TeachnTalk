import React, { useState, useEffect, useRef } from 'react';
import { FaLanguage } from 'react-icons/fa';
import './Chat.css';

const Chat = ({ socket, userName, userId }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [translations, setTranslations] = useState({});
  const [showTranslation, setShowTranslation] = useState(true);
  const messagesEndRef = useRef(null);

  const translateText = async (text, targetLang = 'zh') => {
    // Simple translation placeholder - in production, use a real translation API
    // For demo purposes, we'll just return a placeholder
    return `[Translation: ${text}]`;
  };

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (data) => {
      setMessages(prev => [...prev, data]);
    };

    socket.on('chat-message', handleMessage);

    return () => {
      socket.off('chat-message', handleMessage);
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && socket) {
      socket.emit('chat-message', {
        message: inputMessage.trim(),
        userName,
        userId
      });
      setInputMessage('');
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>Chat</h3>
      </div>
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`chat-message ${msg.userId === userId ? 'own-message' : ''}`}
            >
              <div className="message-header">
                <span className="message-author">{msg.userName}</span>
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="message-content">
                <div className="message-text">{msg.message}</div>
                {showTranslation && msg.message && (
                  <div className="message-translation">
                    <button
                      className="translate-btn"
                      onClick={async () => {
                        if (!translations[msg.message]) {
                          const translated = await translateText(msg.message);
                          setTranslations(prev => ({
                            ...prev,
                            [msg.message]: translated
                          }));
                        }
                      }}
                    >
                      <FaLanguage /> Translate
                    </button>
                    {translations[msg.message] && (
                      <div className="translated-text">
                        {translations[msg.message]}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="chat-input-form">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Type a message..."
          className="chat-input"
        />
        <div className="chat-options">
          <label className="translate-checkbox">
            <input
              type="checkbox"
              checked={showTranslation}
              onChange={(e) => setShowTranslation(e.target.checked)}
            />
            <span>HyperTranslate</span>
          </label>
          <button type="submit" className="chat-send-button">
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;

