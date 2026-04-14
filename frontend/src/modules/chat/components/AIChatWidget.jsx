import React, { useState, useRef, useEffect } from 'react';
import AIChatWindow from './AIChatWindow';
import { Sparkles, X } from 'lucide-react';
import '../ai-chat.css'; // Import the custom animations and styles

/**
 * AIChatWidget
 * A separate floating AI chatbot widget positioned on the left side of the screen
 * so it doesn't collide with the existing human ChatWidget on the right.
 */
const AIChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const popupRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (isOpen && popupRef.current && !popupRef.current.contains(e.target)) {
                handleClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    // Close on Escape key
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
        }, 200); // Wait for scaleOutLeft animation
    };

    const handleToggle = () => {
        if (isOpen) {
            handleClose();
        } else {
            setIsOpen(true);
        }
    };

    return (
        <>
            {/* ── AI Popup window ── */}
            {(isOpen || isClosing) && (
                <div
                    ref={popupRef}
                    className={`fixed bottom-24 left-6 z-50 w-[360px] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden ai-chat-widget-popup${isClosing ? ' closing' : ''}`}
                    style={{ height: '560px', boxShadow: '0 10px 40px rgba(139, 92, 246, 0.2)' }}
                >
                    <AIChatWindow onClose={handleClose} />
                </div>
            )}

            {/* ── Floating Action Button (Left aligned) ── */}
            <button
                onClick={handleToggle}
                title="Launch AI Legal Assistant"
                className={`fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-lg hover:shadow-violet-400/50 hover:scale-105 active:scale-95 transition-all duration-300`}
                style={{ boxShadow: '0 4px 20px rgba(139,92,246,0.4)' }}
            >
                {isOpen ? (
                    <X className="w-6 h-6 animate-in fade-in zoom-in duration-200" />
                ) : (
                    <Sparkles className="w-6 h-6 animate-in fade-in zoom-in duration-200" />
                )}
                
                {/* Always show a small lively green dot when closed to indicate AI is ready */}
                {!isOpen && (
                    <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border-2 border-white"></span>
                    </span>
                 )}
            </button>
        </>
    );
};

export default AIChatWidget;
