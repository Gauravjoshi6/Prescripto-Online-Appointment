import React, { useState, useContext, useRef, useEffect } from 'react';
import { ChatbotContext } from '../context/ChatbotContext';
import './Chatbot.css';

const Chatbot = () => {
  const { messages, isLoading, sendTextMessage, sendAudioMessage, clearMessages } =
    useContext(ChatbotContext);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const mediaRecorderRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendText = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendTextMessage(inputText);
      setInputText('');
    }
  };

  const handleStartRecording = async () => {
    try {
      if (!mediaRecorderRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            setRecordedChunks((prev) => [...prev, event.data]);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(recordedChunks, { type: 'audio/wav' });
          sendAudioMessage(audioBlob);
          setRecordedChunks([]);
        };

        mediaRecorderRef.current = mediaRecorder;
      }

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h2>Healthcare Assistant</h2>
        <button className="clear-btn" onClick={clearMessages} title="Clear chat">
          ✕
        </button>
      </div>

      <div className="chatbot-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message message-${msg.sender}`}>
            <div className="message-content">
              {msg.sender === 'bot' && <span className="message-icon">🤖</span>}
              {msg.sender === 'user' && <span className="message-icon">👤</span>}
              <div className="message-text">{msg.text}</div>
            </div>
            <div className="message-time">
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="message message-bot">
            <div className="message-content">
              <span className="message-icon">🤖</span>
              <div className="message-text loading">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chatbot-input">
        <form onSubmit={handleSendText} className="input-form">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="text-input"
          />

          <button
            type={isRecording ? 'button' : 'submit'}
            disabled={isLoading}
            className="send-btn"
            title={isRecording ? 'Stop recording' : 'Send message'}
          >
            {isLoading ? '⏳' : '📤'}
          </button>
        </form>

        <button
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          disabled={isLoading}
          className={`voice-btn ${isRecording ? 'recording' : ''}`}
          title={isRecording ? 'Stop recording' : 'Start voice message'}
        >
          {isRecording ? (
            <>
              <span className="recording-indicator"></span>
              🎤 Stop
            </>
          ) : (
            '🎤 Voice'
          )}
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
