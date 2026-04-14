import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import useChatSocket from '../hooks/useChatSocket';
import ChatMessageItem from './ChatMessageItem';
import ChatInput from './ChatInput';
import toast from 'react-hot-toast';

/**
 * ChatWindow — the full conversation view inside the popup widget.
 * Renders when a conversation is selected in ConversationList.
 */
const ChatWindow = ({ conversation, onBack, onNewMessage }) => {
    const { user } = useAuth();
    const { caseId, partner, caseTitle } = conversation;

    const currentUserId = user?._id || user?.id;
    const roomId = partner?.id ? `${[currentUserId, partner.id].sort().join('_')}_${caseId}` : null;

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const scrollToBottom = useCallback(() => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
    }, []);

    const handleMessageReceived = useCallback((newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
        if (onNewMessage) onNewMessage(caseId, newMessage);
    }, [caseId, onNewMessage, scrollToBottom]);

    const { isConnected, sendMessage } = useChatSocket(roomId, handleMessageReceived);

    // Fetch history
    useEffect(() => {
        const fetch = async () => {
            try {
                setLoading(true);
                const { data } = await api.get(`/chat/${caseId}`);
                setMessages(Array.isArray(data) ? data : []);
                scrollToBottom();
            } catch {
                toast.error('Failed to load messages');
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [caseId, scrollToBottom]);

    const handleSend = async (text) => {
        if (!partner?.id) {
            toast.error('Cannot identify receiver');
            return;
        }

        let uploadedFiles = [];

        if (selectedFiles.length > 0) {
            try {
                setUploading(true);
                const formData = new FormData();
                selectedFiles.forEach((f) => formData.append('files', f));
                const { data } = await api.post(`/chat/${caseId}/upload`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                uploadedFiles = data;
            } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to upload files');
                setUploading(false);
                return;
            }
        }

        sendMessage({
            message: text,
            receiverId: partner.id,
            ...(uploadedFiles.length > 0 && { files: uploadedFiles }),
        });

        setSelectedFiles([]);
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const valid = files.filter((f) => f.size <= 10 * 1024 * 1024);
        if (valid.length < files.length) toast.error('Some files exceed 10 MB limit.');
        if (selectedFiles.length + valid.length > 5) {
            toast.error('Max 5 files at once.');
            return;
        }
        setSelectedFiles((prev) => [...prev, ...valid]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeFile = (idx) => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));

    const getInitials = (name = '') =>
        name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    const avatarColor = (name = '') => {
        const colors = ['bg-violet-500', 'bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-teal-500', 'bg-emerald-500', 'bg-rose-500'];
        return colors[name.charCodeAt(0) % colors.length];
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 shrink-0">
                <button
                    onClick={onBack}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition shrink-0"
                    title="Back"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                {/* Avatar */}
                <div className="relative shrink-0">
                    <div className={`w-9 h-9 rounded-full ${avatarColor(partner.name)} flex items-center justify-center text-white font-bold text-xs shadow-sm`}>
                        {getInitials(partner.name)}
                    </div>
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-white" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{partner.name}</p>
                    <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                        <span className="text-[10px] text-gray-400">{isConnected ? 'Online' : 'Offline'}</span>
                    </div>
                </div>

                <span className="text-[10px] text-indigo-400 font-medium truncate max-w-[80px] text-right shrink-0" title={caseTitle}>
                    {caseTitle}
                </span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 bg-slate-50 chat-messages-scroll">
                {loading ? (
                    <div className="h-full flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-xs font-semibold text-gray-600">Start the conversation</p>
                        <p className="text-[11px] text-gray-400">Messages are securely logged to this case.</p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <ChatMessageItem key={msg._id} message={msg} compact />
                    ))
                )}

                {uploading && (
                    <div className="flex w-full mb-3 justify-end">
                        <div className="bg-indigo-500/60 text-white rounded-2xl rounded-br-none px-3 py-2 text-xs flex items-center gap-2">
                            <svg className="animate-spin h-3 h-3 text-white" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Uploading…
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* File Preview Strip */}
            {selectedFiles.length > 0 && (
                <div className="bg-white border-t border-gray-100 px-3 py-2 flex gap-2 overflow-x-auto chat-file-preview shrink-0">
                    {selectedFiles.map((file, idx) => (
                        <div key={idx} className="relative group shrink-0 w-16 h-16 rounded-lg bg-gray-50 border border-gray-200 flex flex-col items-center justify-center p-1 text-center">
                            <button
                                onClick={() => removeFile(idx)}
                                className="absolute -top-1.5 -right-1.5 bg-red-100 text-red-600 hover:bg-red-500 hover:text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition z-10"
                            >
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            {file.type.startsWith('image/') ? (
                                <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-9 object-cover rounded mb-0.5" />
                            ) : (
                                <svg className="w-6 h-6 text-indigo-400 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            )}
                            <p className="text-[9px] text-gray-500 truncate w-full">{file.name}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Hidden file input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.mp4,.mp3"
            />

            {/* Input */}
            <ChatInput
                onSend={handleSend}
                onAttachClick={() => fileInputRef.current?.click()}
                disabled={!isConnected || !partner?.id || uploading}
                hasFiles={selectedFiles.length > 0}
                compact
            />
        </div>
    );
};

export default ChatWindow;
