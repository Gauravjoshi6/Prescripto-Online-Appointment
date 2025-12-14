import React, { createContext, useState, useCallback } from 'react';
import axios from 'axios';

export const ChatbotContext = createContext();

export const ChatbotProvider = ({ children }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your healthcare assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const addMessage = useCallback((text, sender) => {
    const newMessage = {
      id: Date.now(),
      text,
      sender,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  }, []);

  const sendTextMessage = useCallback(
    async (userText) => {
      setError(null);
      addMessage(userText, "user");
      setIsLoading(true);

      try {
        const response = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"}/api/chatbot/message`,
          { userMessage: userText }
        );

        if (response.data.success) {
          addMessage(response.data.message, "bot");
        } else {
          addMessage("Sorry, I couldn't process your message.", "bot");
        }
      } catch (err) {
        console.error("Error sending message:", err);
        const errorMessage =
          err.response?.data?.error || "Failed to connect to chatbot. Please try again.";
        addMessage(errorMessage, "bot");
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage]
  );

  const sendAudioMessage = useCallback(
    async (audioBlob) => {
      setError(null);
      addMessage("🎤 Voice message sent...", "user");
      setIsLoading(true);

      try {
        const formData = new FormData();
        formData.append("audio", audioBlob, "audio.wav");

        const response = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL || "http://localhost:4000"}/api/chatbot/audio`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (response.data.success) {
          // Update the last message to show transcribed text
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1].text = `🎤 "${response.data.transcribedText}"`;
            return updated;
          });
          addMessage(response.data.message, "bot");
        } else {
          addMessage("Sorry, I couldn't process your voice message.", "bot");
        }
      } catch (err) {
        console.error("Error sending audio:", err);
        const errorMessage =
          err.response?.data?.error || "Failed to process voice message. Please try again.";
        addMessage(errorMessage, "bot");
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [addMessage]
  );

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: 1,
        text: "Hello! I'm your healthcare assistant. How can I help you today?",
        sender: "bot",
        timestamp: new Date(),
      },
    ]);
    setError(null);
  }, []);

  return (
    <ChatbotContext.Provider
      value={{
        messages,
        isLoading,
        error,
        addMessage,
        sendTextMessage,
        sendAudioMessage,
        clearMessages,
      }}
    >
      {children}
    </ChatbotContext.Provider>
  );
};
