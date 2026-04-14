import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import useChatSocket from '../hooks/useChatSocket';
import ChatMessageItem from '../components/ChatMessageItem';
import ChatInput from '../components/ChatInput';
import toast from 'react-hot-toast';

const ChatPage = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [caseData, setCaseData] = useState(null);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // Identify receiver
    const currentUserId = user?._id || user?.id;
    let receiverId = null;
    let headerName = 'Chat';

    if (caseData) {
        if (user.role === 'CLIENT') {
            const isPlaintiff = caseData.plaintiff === currentUserId || caseData.plaintiff?._id === currentUserId;
            const isDefendant = caseData.defendant === currentUserId || caseData.defendant?._id === currentUserId;
            if (isPlaintiff) {
                receiverId = caseData.plaintiffLawyer?._id || caseData.plaintiffLawyer;
                headerName = caseData.plaintiffLawyer?.name ? `Chat with ${caseData.plaintiffLawyer.name}` : 'Chat with Lawyer';
            } else if (isDefendant) {
                receiverId = caseData.defendantLawyer?._id || caseData.defendantLawyer;
                headerName = caseData.defendantLawyer?.name ? `Chat with ${caseData.defendantLawyer.name}` : 'Chat with Lawyer';
            }
        } else if (user.role === 'LAWYER') {
            const isPlaintiffLawyer = caseData.plaintiffLawyer === currentUserId || caseData.plaintiffLawyer?._id === currentUserId;
            const isDefendantLawyer = caseData.defendantLawyer === currentUserId || caseData.defendantLawyer?._id === currentUserId;
            if (isPlaintiffLawyer) {
                receiverId = caseData.plaintiff?._id || caseData.plaintiff;
                headerName = caseData.plaintiff?.name ? `Chat with ${caseData.plaintiff.name}` : 'Chat with Client';
            } else if (isDefendantLawyer) {
                receiverId = caseData.defendant?._id || caseData.defendant;
                headerName = caseData.defendant?.name ? `Chat with ${caseData.defendant.name}` : 'Chat with Client';
            }
        }
    }

    const handleMessageReceived = (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
    };

    const roomId = receiverId ? `${[currentUserId, receiverId].sort().join('_')}_${caseId}` : null;

    const { isConnected, sendMessage } = useChatSocket(roomId, handleMessageReceived);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setLoading(true);
                const caseRes = await api.get(`/cases/${caseId}`);
                const data = caseRes.data;
                setCaseData(data);

                let partnerId = null;
                const currentUserId = user?._id || user?.id;
                if (user.role === 'CLIENT') {
                    const isPlaintiff = data.plaintiff === currentUserId || data.plaintiff?._id === currentUserId;
                    partnerId = isPlaintiff ? (data.plaintiffLawyer?._id || data.plaintiffLawyer) : (data.defendantLawyer?._id || data.defendantLawyer);
                } else if (user.role === 'LAWYER') {
                    const isPlaintiffLawyer = data.plaintiffLawyer === currentUserId || data.plaintiffLawyer?._id === currentUserId;
                    partnerId = isPlaintiffLawyer ? (data.plaintiff?._id || data.plaintiff) : (data.defendant?._id || data.defendant);
                }

                // Fetch chat history
                const chatRes = await api.get(`/chat/${caseId}?partnerId=${partnerId}`);
                setMessages(chatRes.data);

                scrollToBottom();
            } catch (err) {
                toast.error('Failed to load chat data');
                // Navigate back if unauthorized or not found
                if (err.response?.status === 403 || err.response?.status === 404) {
                    navigate('/cases');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [caseId, navigate]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSend = async (text) => {
        if (!receiverId) {
            toast.error('Cannot identify message receiver in this case');
            return;
        }

        let uploadedFiles = [];

        // Upload files first if they exist
        if (selectedFiles.length > 0) {
            try {
                setUploading(true);
                const formData = new FormData();
                selectedFiles.forEach(file => {
                    formData.append('files', file);
                });

                const { data } = await api.post(`/chat/${caseId}/upload`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                uploadedFiles = data;
            } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to upload files');
                setUploading(false);
                return; // Stop send if upload fails
            }
        }

        sendMessage({
            message: text,
            receiverId,
            ...(uploadedFiles.length > 0 && { files: uploadedFiles })
        });

        // Clear local state
        setSelectedFiles([]);
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleFileUploadRequest = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        // Validation
        const validFiles = files.filter(f => f.size <= 10 * 1024 * 1024);
        if (validFiles.length < files.length) {
            toast.error('Some files exceed the 10MB limit and were skipped.');
        }

        if (selectedFiles.length + validFiles.length > 5) {
            toast.error('You can only attach up to 5 files at once.');
            return;
        }

        setSelectedFiles(prev => [...prev, ...validFiles]);
        // reset input so the exact same file can be selected again if removed
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeSelectedFile = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    // If loading or finding context
    if (loading) {
        return (
            <div className="max-w-4xl mx-auto h-[80vh] bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-slate-50 rounded-xl shadow-md border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-white px-6 py-4 border-b border-gray-100 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition"
                        title="Go back"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">{headerName}</h2>
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            <span className="text-xs text-gray-500 font-medium">
                                {isConnected ? 'Secure Connection Active' : 'Disconnected'}
                            </span>
                        </div>
                    </div>
                </div>
                {caseData && (
                    <button
                        onClick={() => navigate(`/cases/${caseId}`)}
                        className="text-xs font-semibold px-3 py-1.5 bg-gray-50 text-indigo-600 border border-gray-200 hover:bg-gray-100 rounded-md transition"
                    >
                        View Case
                    </button>
                )}
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-70">
                        <div className="w-16 h-16 bg-indigo-50 text-indigo-400 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-lg font-medium text-gray-800">No messages yet</p>
                        <p className="text-sm text-gray-500 mt-1 max-w-sm">This is the start of a secure, encrypted conversation. Messages sent here are logged securely to the case file.</p>
                    </div>
                ) : (
                    messages.map((msg) => (
                        <ChatMessageItem key={msg._id} message={msg} />
                    ))
                )}
                {uploading && (
                    <div className="flex w-full mb-4 justify-end">
                        <div className="bg-indigo-600/50 text-white rounded-2xl rounded-br-none px-4 py-2 text-sm flex items-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Uploading file...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Selected Files Preview Area */}
            {selectedFiles.length > 0 && (
                <div className="bg-white border-t border-gray-100 p-3 flex gap-3 overflow-x-auto">
                    {selectedFiles.map((file, idx) => (
                        <div key={idx} className="relative group shrink-0 w-24 h-24 rounded-lg bg-gray-50 border border-gray-200 flex flex-col items-center justify-center p-2 text-center">
                            <button
                                onClick={() => removeSelectedFile(idx)}
                                className="absolute -top-2 -right-2 bg-red-100 text-red-600 hover:bg-red-500 hover:text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-sm z-10"
                                title="Remove file"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            {file.type.startsWith('image/') ? (
                                <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-12 object-cover rounded mb-1" />
                            ) : (
                                <svg className="w-8 h-8 text-indigo-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            )}
                            <p className="text-[10px] text-gray-500 truncate w-full">{file.name}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Hidden File Input (Multiple) */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.mp4,.mp3"
            />

            {/* Input Area */}
            <ChatInput
                onSend={handleSend}
                onAttachClick={handleFileUploadRequest}
                disabled={!isConnected || !receiverId || uploading}
                hasFiles={selectedFiles.length > 0}
            />
        </div>
    );
};

export default ChatPage;
