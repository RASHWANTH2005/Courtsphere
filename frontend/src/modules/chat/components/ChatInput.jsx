import React, { useState } from 'react';

const ChatInput = ({ onSend, onAttachClick, disabled, hasFiles, compact = false }) => {
    const [message, setMessage] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if ((message.trim() || hasFiles) && !disabled) {
            onSend(message);
            setMessage('');
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className={`border-t border-gray-100 bg-white flex gap-2 items-center ${compact ? 'px-3 py-2.5' : 'p-4 gap-3'}`}
        >
            <button
                type="button"
                onClick={onAttachClick}
                disabled={disabled}
                className={`text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition disabled:opacity-50 ${compact ? 'p-1.5' : 'p-2.5'}`}
                title="Attach Document"
            >
                <svg className={compact ? 'w-4 h-4' : 'w-5 h-5'} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
            </button>
            <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message…"
                disabled={disabled}
                className={`flex-1 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition disabled:opacity-50 ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5'}`}
            />
            <button
                type="submit"
                disabled={disabled || (!message.trim() && !hasFiles)}
                className={`bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm flex items-center justify-center ${compact ? 'p-2' : 'px-5 py-2.5 text-sm'}`}
                title="Send"
            >
                {compact ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                ) : (
                    'Send'
                )}
            </button>
        </form>
    );
};

export default ChatInput;
