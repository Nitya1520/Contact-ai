import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useToast } from '../context/ToastContext';
import aiService from '../services/aiService';
import ChatMessage from '../components/ChatMessage';
import { MessageSquare, Sparkles, Send, Trash2, ArrowRight, UserPlus, CornerDownLeft, Terminal, RefreshCw, Mic } from 'lucide-react';

const AIAssistantPage = () => {
  const { showToast } = useToast();

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const scrollRef = useRef();

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice dictation is not supported by your browser.', 'warning');
      return;
    }
    if (isListening) return;

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        showToast('Listening... Speak your query', 'info');
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setPrompt(transcript);
        showToast(`Transcribed: "${transcript}"`, 'success');
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // Load chat session lists from backend on mount
  const loadHistory = useCallback(async (selectFirst = false) => {
    setLoadingHistory(true);
    try {
      const data = await aiService.getChatSessions();
      const list = Array.isArray(data) ? data : data.results || [];
      setChatHistory(list);
      if (selectFirst && list.length > 0 && !activeSessionId) {
        setActiveSessionId(list[0].id);
      }
    } catch (err) {
      console.error("Failed to load sessions list", err);
    } finally {
      setLoadingHistory(false);
    }
  }, [activeSessionId]);

  useEffect(() => {
    loadHistory(true);
  }, [loadHistory]);

  // Load messages whenever activeSessionId changes
  const loadMessages = useCallback(async () => {
    if (!activeSessionId) {
      setMessages([
        {
          id: '1',
          sender: 'ai',
          text: "Hello! I am your AI Contact Assistant. Ask me questions about your contacts using natural language.\n\nTry sending a query or clicking a suggestion below!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    setLoadingMessages(true);
    try {
      const data = await aiService.getChatMessages(activeSessionId);
      const list = Array.isArray(data) ? data : data.results || [];
      const formatted = list.map(m => ({
        id: m.id,
        sender: m.role, // role 'user' or 'ai'
        text: m.content,
        contacts: m.contacts ? m.contacts.map(c => ({
          ...c,
          phone: c.phone_number,
          avatarUrl: c.avatar_url
        })) : [],
        timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      setMessages(formatted);
    } catch (err) {
      showToast('Failed to load chat history.', 'error');
    } finally {
      setLoadingMessages(false);
    }
  }, [activeSessionId, showToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const suggestedPrompts = [
    { text: "Show all managers", query: "Show all managers" },
    { text: "Find Raj Patel", query: "Find Raj Patel" },
    { text: "Show all developers", query: "Show all developers" },
    { text: "Who works at Infosys?", query: "Who works at Infosys?" },
    { text: "Give me phone numbers of software engineers", query: "Give me phone numbers of software engineers" }
  ];

  const handleSendMessage = async (e, customQuery) => {
    if (e) e.preventDefault();
    const queryToSend = customQuery || prompt;
    if (!queryToSend.trim()) return;

    // 1. Add user message locally for instant feedback
    const userMsg = {
      id: `temp-${Date.now()}`,
      sender: 'user',
      text: queryToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!customQuery) setPrompt('');
    setIsTyping(true);

    try {
      // 2. Submit to backend API via aiService
      const res = await aiService.sendMessage(queryToSend, activeSessionId);
      
      // Update session context if a new session was created by the backend
      if (!activeSessionId && res.session_id) {
        setActiveSessionId(res.session_id);
        loadHistory();
      }

      // Add AI response message
      const aiMsg = {
        id: res.message.id,
        sender: res.message.role,
        text: res.message.content,
        contacts: res.contacts ? res.contacts.map(c => ({
          ...c,
          phone: c.phone_number,
          avatarUrl: c.avatar_url
        })) : [],
        timestamp: new Date(res.message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      showToast('Error communicating with AI assistant.', 'error');
    } finally {
      setIsTyping(false);
    }
  };

  const handleCreateNewThread = async () => {
    try {
      const newSession = await aiService.createChatSession('New Discussion');
      setActiveSessionId(newSession.id);
      loadHistory();
      showToast('Created new chat thread.', 'success');
    } catch (err) {
      showToast('Failed to create thread', 'error');
    }
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation();
    try {
      await aiService.deleteChatSession(id);
      showToast('Session deleted', 'info');
      if (activeSessionId === id) {
        setActiveSessionId(null);
      }
      loadHistory();
    } catch (err) {
      showToast('Failed to delete session', 'error');
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] flex rounded-3xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden bg-white/45 dark:bg-slate-900/30 backdrop-blur-md shadow-xl animate-fade-in m-4">
      {/* Session History Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200/50 dark:border-slate-800/30 bg-slate-50/50 dark:bg-slate-900/40 p-4 justify-between">
        <div className="space-y-4 overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Conversations</h3>
            <button
              onClick={handleCreateNewThread}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-250/50 dark:hover:bg-slate-850/50 transition-all cursor-pointer"
              title="New Chat"
            >
              <UserPlus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1 overflow-y-auto flex-grow pr-1">
            {chatHistory.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveSessionId(item.id)}
                className={`group w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer border ${
                  activeSessionId === item.id
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-indigo-100/30 dark:border-indigo-900/20 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/20 dark:hover:bg-slate-800/20 border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{item.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteSession(e, item.id)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-500 rounded transition-opacity"
                  title="Delete Thread"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {chatHistory.length === 0 && (
              <p className="text-[11px] text-slate-400 text-center py-6">No saved conversations.</p>
            )}
          </div>
        </div>

        {/* Console helper */}
        <div className="p-3 bg-slate-950 text-emerald-400 font-mono text-[10px] rounded-xl flex items-center gap-2 border border-slate-800 shadow-inner flex-shrink-0">
          <Terminal className="w-3.5 h-3.5 text-emerald-500" />
          <span>Gemini 1.5 Flash / Local NLP</span>
        </div>
      </aside>

      {/* Main Chat Window */}
      <div className="flex-grow flex flex-col justify-between h-full bg-white/30 dark:bg-slate-900/10">
        {/* Chat Header */}
        <div className="px-6 py-4.5 border-b border-slate-200/50 dark:border-slate-800/30 flex items-center justify-between bg-slate-50/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">AI assistant</h2>
              <p className="text-[10px] text-slate-400">Natural language directory query processor</p>
            </div>
          </div>
          {activeSessionId && (
            <button
              onClick={(e) => handleDeleteSession(e, activeSessionId)}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
              title="Delete Active thread"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        {/* Chat Messages flow */}
        <div
          ref={scrollRef}
          className="flex-grow p-6 overflow-y-auto space-y-4"
        >
          {loadingMessages ? (
            <div className="flex justify-center items-center h-full">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
            </div>
          ) : (
            messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))
          )}

          {isTyping && (
            <ChatMessage
              message={{
                sender: 'ai',
                isTyping: true,
                timestamp: 'Typing...'
              }}
            />
          )}
        </div>

        {/* Suggestion Prompts & Form inputs */}
        <div className="p-4 sm:p-6 border-t border-slate-200/50 dark:border-slate-800/30 bg-slate-50/20 backdrop-blur-sm">
          {/* Suggested prompts list (render only if chat has fewer messages/clean thread) */}
          {messages.length <= 1 && (
            <div className="mb-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 pl-1">Suggested prompts</p>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(null, p.query)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/80 hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all cursor-pointer"
                  >
                    {p.text}
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form input with Voice Dictation */}
          <form onSubmit={(e) => handleSendMessage(e)} className="relative flex items-center">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI to query contacts... (or click microphone to speak)"
              className="w-full pl-4 pr-24 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white/70 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-inner transition-all"
            />
            <div className="absolute right-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Voice Dictation (Speech-to-Text)"
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={!prompt.trim() || isTyping}
                className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-md transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
          <div className="flex justify-between items-center mt-2 px-1 text-[10px] text-slate-400">
            <span>Local-first AI Assistant with resilient mock NLP fallback.</span>
            <span className="hidden sm:inline">Press Enter <CornerDownLeft className="w-2.5 h-2.5 inline align-middle" /> to submit</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
