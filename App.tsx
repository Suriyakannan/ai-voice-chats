import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import type { ChatMessage } from './types';
import { ChatHeader } from './components/ChatHeader';
import { ChatMessages } from './components/ChatMessages';
import { ChatInput } from './components/ChatInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const ttsQueue = useRef<string[]>([]);
  const isSpeaking = useRef(false);
  const prevMessagesLength = useRef(messages.length);

  useEffect(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
      });
      setChat(newChat);
    } catch (e: any) {
      setError(e.message || "Failed to initialize Gemini AI. Please check your API key.");
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);
  
  const processTtsQueue = useCallback(() => {
    if (isSpeaking.current || ttsQueue.current.length === 0 || !window.speechSynthesis) {
      return;
    }
    
    isSpeaking.current = true;
    const textToSpeak = ttsQueue.current.shift();

    if (textToSpeak) {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.onend = () => {
            isSpeaking.current = false;
            processTtsQueue(); // Process the next item in the queue
        };
        utterance.onerror = (event) => {
            console.error('SpeechSynthesisUtterance.onerror', event);
            isSpeaking.current = false;
            processTtsQueue();
        };
        window.speechSynthesis.speak(utterance);
    } else {
      isSpeaking.current = false;
    }
  }, []);

  const speak = useCallback((text: string) => {
    if (text) {
      ttsQueue.current.push(text);
      processTtsQueue();
    }
  }, [processTtsQueue]);

  useEffect(() => {
    if (isTtsEnabled && messages.length > prevMessagesLength.current) {
      const newMessages = messages.slice(prevMessagesLength.current);
      newMessages.forEach(msg => {
        if (msg.text) {
          speak(msg.text);
        }
      });
    }
    prevMessagesLength.current = messages.length;
  }, [messages, isTtsEnabled, speak]);


  const handleSendMessage = async (inputText: string, imageFile: File | null) => {
    if (!inputText.trim() && !imageFile) return;
    if (!chat) {
        setError("Chat is not initialized.");
        return;
    }

    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
    };

    let imagePart = null;
    if (imageFile) {
        try {
            const base64Image = await fileToBase64(imageFile);
            userMessage.image = base64Image;
            imagePart = {
                inlineData: {
                    data: base64Image.split(',')[1],
                    mimeType: imageFile.type,
                },
            };
        } catch (e) {
            setError("Failed to process image file.");
            setIsLoading(false);
            return;
        }
    }

    setMessages(prev => [...prev, userMessage]);

    try {
        const messageParts = [];
        if (imagePart) {
            messageParts.push(imagePart);
        }
        if (inputText.trim()) {
            messageParts.push({ text: inputText });
        }
        
        const response = await chat.sendMessage({ message: messageParts });
        
        const modelMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: response.text,
        };
        setMessages(prev => [...prev, modelMessage]);

    } catch (e: any) {
        setError(e.message || "An error occurred while communicating with the AI.");
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const toggleTts = () => {
    setIsTtsEnabled(prev => {
        const newState = !prev;
        if (newState) {
            // When enabling, read all existing messages from the start.
            // First, stop any currently playing audio and clear the queue.
            window.speechSynthesis.cancel();
            isSpeaking.current = false;
            // Then, populate the queue with all messages.
            ttsQueue.current = messages.map(m => m.text).filter(Boolean);
            // Finally, start processing the queue.
            processTtsQueue();
        } else {
            // When disabling, stop all speech and clear the queue.
            ttsQueue.current = [];
            isSpeaking.current = false;
            window.speechSynthesis.cancel();
        }
        return newState;
    });
  };


  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <ChatHeader isTtsEnabled={isTtsEnabled} onToggleTts={toggleTts} />
      <ChatMessages messages={messages} ref={chatContainerRef} />
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      {error && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-red-500 text-white p-3 rounded-lg shadow-lg">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default App;
