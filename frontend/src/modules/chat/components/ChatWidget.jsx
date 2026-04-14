import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import useChat from '../hooks/useChat';
import ConversationList from './ConversationList';
import ChatWindow from './ChatWindow';
import '../chat.css';

/**
 * ChatWidget — the floating chat button + popup overlay.
 * Dropped into MainLayout, visible on every page for CLIENT and LAWYER roles.
 */
const ChatWidget = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [activeConversation, setActiveConversation] = useState(null);
    const popupRef = useRef(null);

    const {
        conversations,
        loading,
        unreadCounts,
        totalUnread,
        lastMessages,
        markAsRead,
        incrementUnread,
        updateLastMessage,
        refreshConversations,
    } = useChat(user);

    // Close popup on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (isOpen && popupRef.current && !popupRef.current.contains(e.target)) {
                handleClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    // Close popup on Escape key
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape' && isOpen) handleClose();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsOpen(false);
            setIsClosing(false);
        }, 180);
    };

    const handleToggle = () => {
        if (isOpen) {
            handleClose();
        } else {
            setIsOpen(true);
            // Re-fetch conversations every time the popup opens so newly
            // claimed/assigned cases appear without a full page reload
            refreshConversations();
        }
    };

    const handleSelectConversation = (conv) => {
        setActiveConversation(conv);
        markAsRead(conv.caseId);
    };

    const handleBack = () => {
        setActiveConversation(null);
    };

    /**
     * Called by ChatWindow when a new message arrives.
     * If the message is for a DIFFERENT conversation than the active one, increment unread.
     */
    const handleNewMessage = useCallback((caseId, message) => {
        updateLastMessage(caseId, message);
        const isActiveConv = activeConversation?.caseId === caseId;
        if (!isOpen || !isActiveConv) {
            incrementUnread(caseId, message);
        }
    }, [activeConversation, isOpen, incrementUnread, updateLastMessage]);

    return (
        <>
            {/* ── Popup ── */}
            {(isOpen || isClosing) && (
                <div
                    ref={popupRef}
                    className={`fixed bottom-24 right-6 z-50 w-[360px] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden chat-widget-popup${isClosing ? ' closing' : ''}`}
                    style={{ height: '520px' }}
                >
                    {activeConversation ? (
                        /* ── Chat Window ── */
                        <ChatWindow
                            conversation={activeConversation}
                            onBack={handleBack}
                            onNewMessage={handleNewMessage}
                        />
                    ) : (
                        /* ── Conversation List ── */
                        <>
                            {/* Header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white shrink-0">
                                <div>
                                    <h2 className="text-base font-bold text-gray-900">Chats</h2>
                                    {totalUnread > 0 && (
                                        <p className="text-xs text-indigo-500 font-medium">{totalUnread} unread message{totalUnread !== 1 ? 's' : ''}</p>
                                    )}
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
                                    title="Close chat"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>


                            {/* Conversation list (includes live search bar) */}
                            <ConversationList
                                conversations={conversations}
                                loading={loading}
                                unreadCounts={unreadCounts}
                                lastMessages={lastMessages}
                                onSelectConversation={handleSelectConversation}
                            />

                            {/* Footer branding */}
                            <div className="px-4 py-2.5 border-t border-gray-50 shrink-0 flex items-center justify-center gap-1.5">
                                <div className="w-4 h-4 bg-indigo-600 rounded-md flex items-center justify-center">
                                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                            d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                                    </svg>
                                </div>
                                <span className="text-[10px] text-gray-400 font-medium">CourtSphere Secure Chat</span>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* ── Floating Action Button ── */}
            <button
                onClick={handleToggle}
                title="Open chat"
                className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-lg hover:shadow-indigo-300/50 hover:scale-105 active:scale-95 transition-all duration-200 ${!isOpen && totalUnread > 0 ? 'chat-fab-pulse' : ''}`}
                style={{ boxShadow: '0 4px 24px rgba(99,102,241,0.35)' }}
            >
                {isOpen ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                ) : (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                )}

                {/* Unread badge */}
                {!isOpen && totalUnread > 0 && (
                    <span className="chat-badge absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1.5 border-2 border-white shadow-sm">
                        {totalUnread > 99 ? '99+' : totalUnread}
                    </span>
                )}
            </button>
        </>
    );
};

export default ChatWidget;
