import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Paperclip } from 'lucide-react';

/**
 * ConversationList — renders the "home" screen of the chat popup.
 * Shows one row per case where the user has a chat partner.
 * Includes live search filtering by name, case title, or last message.
 */
const ConversationList = ({
    conversations,
    loading,
    unreadCounts,
    lastMessages,
    onSelectConversation,
}) => {
    const { user } = useAuth();
    const [query, setQuery] = useState('');

    const getInitials = (name = '') =>
        name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const diffMins = Math.floor((Date.now() - d) / 60000);
        if (diffMins < 1) return 'now';
        if (diffMins < 60) return `${diffMins}m`;
        const diffHrs = Math.floor(diffMins / 60);
        if (diffHrs < 24) return `${diffHrs}h`;
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const getLastMessagePreview = (caseId) => {
        const msg = lastMessages?.[caseId];
        if (!msg) return 'No messages yet';
        const currentUserId = user?._id || user?.id;
        const isMe = (msg.senderId?._id || msg.senderId) === currentUserId;
        const prefix = isMe ? 'You: ' : '';
        if (msg.files?.length > 0 && !msg.message) {
            return (
                <span className="flex items-center gap-1">
                    {prefix}<Paperclip className="w-3 h-3" /> {msg.files[0].fileName || 'Attachment'}
                </span>
            );
        }
        return `${prefix}${msg.message || ''}`;
    };

    const avatarColor = (name = '') => {
        const colors = ['bg-violet-500', 'bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-teal-500', 'bg-emerald-500', 'bg-rose-500'];
        return colors[(name.charCodeAt(0) || 0) % colors.length];
    };

    // --- Live search filtering ---
    const filtered = query.trim()
        ? conversations.filter((conv) => {
            const q = query.toLowerCase();
            const nameMatch = conv.partner.name.toLowerCase().includes(q);
            const caseMatch = conv.caseTitle.toLowerCase().includes(q);
            const lastMsg = lastMessages?.[conv.caseId];
            const msgMatch = lastMsg?.message?.toLowerCase().includes(q);
            return nameMatch || caseMatch || msgMatch;
        })
        : conversations;

    if (loading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-10">
                <div className="w-8 h-8 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                <p className="text-xs text-gray-400">Loading conversations…</p>
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-10 px-6 text-center">
                <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
                    <svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                </div>
                <p className="text-sm font-semibold text-gray-700">No conversations yet</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                    Conversations appear here once you are assigned a lawyer or client on a case.
                </p>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search bar */}
            <div className="px-4 py-2.5 border-b border-gray-50 shrink-0">
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                    <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search conversations…"
                        className="flex-1 bg-transparent text-xs text-gray-700 placeholder-gray-400 focus:outline-none"
                    />
                    {query && (
                        <button
                            onClick={() => setQuery('')}
                            className="text-gray-300 hover:text-gray-500 transition"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto chat-conv-scroll divide-y divide-gray-50">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2 text-center px-6">
                        <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <p className="text-xs text-gray-400">No results for "<span className="font-medium text-gray-600">{query}</span>"</p>
                    </div>
                ) : (
                    filtered.map((conv) => {
                        const unread = unreadCounts?.[conv.caseId] || 0;
                        const lastMsg = lastMessages?.[conv.caseId];

                        return (
                            <button
                                key={conv.caseId}
                                onClick={() => onSelectConversation(conv)}
                                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-indigo-50/60 transition-colors text-left group"
                            >
                                {/* Avatar */}
                                <div className="relative shrink-0">
                                    <div className={`w-11 h-11 rounded-full ${avatarColor(conv.partner.name)} flex items-center justify-center text-white font-bold text-sm shadow-sm`}>
                                        {getInitials(conv.partner.name)}
                                    </div>
                                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-white online-dot" />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-0.5">
                                        <span className="text-sm font-semibold text-gray-800 truncate">
                                            {conv.partner.name}
                                        </span>
                                        {lastMsg && (
                                            <span className="text-[10px] text-gray-400 shrink-0 ml-2">
                                                {formatTime(lastMsg.createdAt)}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className={`text-xs truncate ${unread > 0 ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>
                                            {getLastMessagePreview(conv.caseId)}
                                        </p>
                                        {unread > 0 && (
                                            <span className="ml-2 shrink-0 min-w-[18px] h-[18px] rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center px-1 chat-badge">
                                                {unread > 99 ? '99+' : unread}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-indigo-400 mt-0.5 truncate">{conv.caseTitle}</p>
                                </div>
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default ConversationList;
