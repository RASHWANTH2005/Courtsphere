import React, { useState, useRef, useEffect } from 'react';
import { askAIBot } from '../../../api/aiChat.api';
import { Sparkles, Send, Bot, User, Loader2 } from 'lucide-react';

const SUGGESTIONS = [
    "What is IPC 378 (Theft)?",
    "Explain criminal breach of trust (IPC 406)",
    "Punishment for cheating under IPC 420",
    "Tell me about IPC 506 (Criminal Intimidation)"
];

const AIChatWindow = ({ onClose }) => {
    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'bot',
            text: 'Hello! I am your AI Legal Assistant powered by CourtSphere RAG. How can I help you today?',
            timestamp: new Date().toISOString()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async (textOverride = null) => {
        const text = textOverride || input;
        if (!text.trim()) return;

        const userMsg = {
            id: Date.now().toString(),
            role: 'user',
            text: text.trim(),
            timestamp: new Date().toISOString()
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const responseTxt = await askAIBot(text.trim());
            const botMsg = {
                id: (Date.now() + 1).toString(),
                role: 'bot',
                text: responseTxt,
                timestamp: new Date().toISOString()
            };
            setMessages((prev) => [...prev, botMsg]);
        } catch (error) {
            const errorMsg = {
                id: (Date.now() + 1).toString(),
                role: 'bot',
                text: "I'm sorry, I'm having trouble connecting to my servers right now.",
                isError: true,
                timestamp: new Date().toISOString()
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-md">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-gray-900 leading-tight">AI Assistant</h2>
                        <p className="text-xs text-violet-600 font-medium flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            Online (RAG Powered)
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
                    title="Close AI Chat"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Messages Area */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 ai-chat-scroll scroll-smooth"
            >
                {messages.map((msg, idx) => (
                    <div 
                        key={msg.id} 
                        className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''} ${idx === 0 ? 'ai-greeting-bubble' : ''}`}
                    >
                        {/* Avatar */}
                        <div className="shrink-0 flex items-end">
                            {msg.role === 'bot' ? (
                                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-sm">
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                            ) : (
                                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center">
                                    <User className="w-4 h-4 text-slate-500" />
                                </div>
                            )}
                        </div>

                        {/* Bubble */}
                        <div 
                            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                                msg.role === 'bot' 
                                    ? (msg.isError ? 'bg-red-50 text-red-600 border border-red-100' : 'ai-message-bubble text-slate-700 rounded-bl-sm')
                                    : 'bg-indigo-600 text-white rounded-br-sm shadow-md'
                            }`}
                        >
                            {msg.text}
                        </div>
                    </div>
                ))}

                {/* Loading indicator */}
                {isLoading && (
                    <div className="flex gap-3 max-w-[85%]">
                        <div className="shrink-0 flex items-end">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-sm">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <div className="px-4 py-3 rounded-2xl ai-message-bubble rounded-bl-sm flex items-center gap-1.5 h-[42px]">
                            <div className="ai-typing-dot"></div>
                            <div className="ai-typing-dot"></div>
                            <div className="ai-typing-dot"></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Suggestions */}
            {messages.length === 1 && !isLoading && (
                <div className="px-4 pb-2 bg-slate-50 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion, i) => (
                        <button
                            key={i}
                            onClick={() => handleSend(suggestion)}
                            className="bg-white border border-violet-200 text-violet-700 text-xs px-3 py-1.5 rounded-full hover:bg-violet-50 transition-colors shadow-sm text-left truncate max-w-full"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100 shrink-0">
                <form 
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="flex items-center gap-2 bg-slate-100 rounded-full pr-1 pl-4 py-1 flex-1 relative border border-transparent focus-within:border-violet-300 focus-within:bg-white transition-colors focus-within:shadow-sm"
                >
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask the AI legal assistant..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-1 outline-none text-slate-700 placeholder-slate-400"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                            input.trim() && !isLoading
                                ? 'bg-violet-600 text-white shadow-md hover:bg-violet-700 hover:scale-105 active:scale-95'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                    </button>
                </form>
                <div className="text-center mt-2">
                    <span className="text-[10px] text-slate-400 tracking-wide font-medium">Responses generated by AI may not be 100% accurate</span>
                </div>
            </div>
        </div>
    );
};

export default AIChatWindow;
