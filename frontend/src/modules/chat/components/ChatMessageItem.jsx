import React from 'react';
import { useAuth } from '../../../context/AuthContext';

const ChatMessageItem = ({ message, compact = false }) => {
    const { user } = useAuth();

    const currentUserId = user?._id || user?.id;
    const isMe = message.senderId?._id === currentUserId || message.senderId === currentUserId;

    return (
        <div className={`flex w-full ${compact ? 'mb-2' : 'mb-4'} ${isMe ? 'justify-end' : 'justify-start'}`}>
            <div className={`${compact ? 'max-w-[82%] rounded-xl px-3 py-2' : 'max-w-[75%] rounded-2xl px-4 py-2.5'} shadow-sm ${isMe
                ? 'bg-indigo-600 text-white rounded-br-none'
                : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                {!isMe && (
                    <p className="text-[10px] font-bold text-gray-400 mb-0.5">
                        {message.senderId?.name || 'User'}
                    </p>
                )}

                {message.files && message.files.length > 0 && (
                    <div className="mb-2 w-full grid gap-1.5">
                        {message.files.map((file, idx) => (
                            <div key={idx} className="overflow-hidden rounded-lg border border-white/20">
                                {file.fileType?.startsWith('image/') ? (
                                    <img
                                        src={`http://localhost:5000${file.fileUrl}`}
                                        alt={file.fileName || 'Attachment'}
                                        className={`max-w-full h-auto ${compact ? 'max-h-36' : 'max-h-48'} object-cover rounded-md cursor-pointer hover:opacity-90 transition`}
                                        onClick={() => window.open(`http://localhost:5000${file.fileUrl}`, '_blank')}
                                    />
                                ) : (
                                    <a
                                        href={`http://localhost:5000${file.fileUrl}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`flex items-center gap-2 p-2 rounded-lg ${isMe ? 'bg-indigo-700/50 hover:bg-indigo-700' : 'bg-gray-50 hover:bg-gray-100'} transition`}
                                    >
                                        <svg className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} shrink-0 ${isMe ? 'text-indigo-200' : 'text-indigo-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium truncate">{file.fileName || 'Document attached'}</p>
                                            <p className={`text-[10px] ${isMe ? 'text-indigo-200' : 'text-gray-500'} truncate`}>{file.fileType || 'Unknown format'}</p>
                                        </div>
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {message.message && (
                    <p className={`${compact ? 'text-xs' : 'text-sm'} whitespace-pre-wrap break-words`}>
                        {message.message}
                    </p>
                )}
                <p className={`text-[10px] mt-0.5 text-right inline-block w-full ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
    );
};

export default ChatMessageItem;

