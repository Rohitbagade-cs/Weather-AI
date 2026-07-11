'use client';

import React, { useState, useEffect, useRef } from 'react';
import { storage, UserProfile } from '@/lib/storage';
import { api } from '@/lib/api';
import { useLanguage } from '@/components/language-provider';
import {
  MessageSquare,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  AlertTriangle,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export default function ChatPage() {
  const { t, language } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  // Audio / Speech states
  const [isRecording, setIsRecording] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [recognition, setRecognition] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const promptChips = [
    'Can I travel today?',
    'What should I pack in my kit?',
    'Nearest emergency shelter?',
    'What if the electricity goes off?',
    'Show me emergency numbers.'
  ];

  useEffect(() => {
    setProfile(storage.getProfile());
    
    // Seed initial greeting message
    setMessages([
      {
        id: 'init',
        sender: 'ai',
        text: `Hello! I am MonsoonShield AI. Ask me about weather conditions, travel safety, emergency provisions, or copy municipal contacts. How can I help you prepare today?`,
        timestamp: new Date().toISOString()
      }
    ]);

    // Initialize Web Speech Recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        
        // Map UI languages to standard BCP47 tags for Speech Recognition
        const langMap: { [key: string]: string } = {
          en: 'en-US', hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', gu: 'gu-IN', bn: 'bn-IN'
        };
        recog.lang = langMap[language] || 'en-US';

        recog.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputValue(transcript);
          setIsRecording(false);
        };

        recog.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsRecording(false);
        };

        recog.onend = () => {
          setIsRecording(false);
        };

        setRecognition(recog);
      }
    }
  }, [language]);

  useEffect(() => {
    // Scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const replyText = await api.sendChatMessage(textToSend, profile, language);
      const aiMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiMsg]);

      // Read reply text aloud if speech is enabled
      if (speechEnabled && typeof window !== 'undefined') {
        const synth = window.speechSynthesis;
        if (synth) {
          synth.cancel(); // stop previous speech
          const utterance = new SpeechSynthesisUtterance(replyText.replace(/[*#]/g, ''));
          // Configure language synthesis
          const voiceMap: { [key: string]: string } = {
            en: 'en-US', hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', gu: 'gu-IN', bn: 'bn-IN'
          };
          utterance.lang = voiceMap[language] || 'en-US';
          synth.speak(utterance);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognition) {
      alert('Speech-to-Text is not supported in this browser version. Please type your message.');
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      recognition.start();
    }
  };

  if (!profile) {
    return (
      <div className="p-8 rounded-3xl border border-blue-500/20 bg-blue-950/20 text-center max-w-xl mx-auto my-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-200">Safety Profile Required</h2>
        <p className="text-sm text-slate-400">
          We need to load your household details and city location parameters to run chatbot routing safely and answers localized concerns.
        </p>
        <a href="/dashboard/profile" className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 font-bold hover:bg-blue-500">
          Setup Profile
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] justify-between pb-4">
      {/* Header details */}
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-blue-500" />
          <div>
            <h2 className="text-lg font-bold text-slate-200">AI Chat Assistant</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Dual Live / Offline Conversational Safety Hub
            </p>
          </div>
        </div>

        {/* Audio control toggler */}
        <button
          onClick={() => setSpeechEnabled(!speechEnabled)}
          className={`p-2 rounded-lg border border-white/10 hover:bg-white/5 transition-all text-slate-400 hover:text-white cursor-pointer ${
            speechEnabled ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' : ''
          }`}
          title={speechEnabled ? 'AI Voice Response Active' : 'AI Voice Response Muted'}
        >
          {speechEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
        </button>
      </div>

      {/* Message history */}
      <div className="flex-grow overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin my-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            {/* Avatar placeholder */}
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
              msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 border border-white/5 text-blue-400'
            }`}>
              {msg.sender === 'user' ? 'U' : 'AI'}
            </div>

            <div className={`p-4 rounded-2xl border text-xs leading-relaxed font-medium whitespace-pre-wrap ${
              msg.sender === 'user'
                ? 'bg-blue-600/15 border-blue-500/20 text-blue-100 rounded-tr-none'
                : 'bg-slate-900/40 border-white/5 text-slate-300 rounded-tl-none shadow-md'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/5 flex items-center justify-center text-xs font-bold text-blue-400">
              AI
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/5 rounded-tl-none flex gap-1.5 items-center">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input section */}
      <div className="space-y-3">
        {/* Suggestion Chips */}
        {messages.length === 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
            {promptChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip)}
                className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-[10px] text-slate-400 hover:text-white font-bold shrink-0 transition-all cursor-pointer flex items-center gap-1"
              >
                <span>{chip}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}

        {/* Input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputValue);
          }}
          className="flex items-center gap-2"
        >
          {/* Speech capture button */}
          <button
            type="button"
            onClick={toggleRecording}
            className={`p-3 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isRecording
                ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
            title="Voice Search (Multilingual)"
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text entry field */}
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={isRecording ? 'Listening to voice...' : 'Ask about evacuation safety, grocery budgets...'}
            className="flex-grow px-4 py-3 bg-slate-900/60 border border-white/10 focus:border-blue-500 outline-none rounded-xl text-xs text-white"
          />

          <button
            type="submit"
            className="p-3 rounded-xl bg-blue-600 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/25 transition-all text-white shrink-0 cursor-pointer"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
