import { useState, useEffect, useCallback } from 'react';
import api from '../../../api/axios';

/**
 * useChat – Central hook for the floating chat widget.
 *
 * Fetches the current user's cases and derives "conversations" from them,
 * i.e. who the user can chat with. Also tracks unread message counts.
 *
 * @param {object} user - From AuthContext
 */
const useChat = (user) => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [unreadCounts, setUnreadCounts] = useState({});   // { caseId: number }
    const [lastMessages, setLastMessages] = useState({});   // { caseId: message }

    const currentUserId = user?._id || user?.id;

    /**
     * Derive the chat partner from a case document, depending on user role.
     */
    const derivePartner = useCallback((caseDoc) => {
        if (!caseDoc || !user) return null;

        if (user.role === 'CLIENT') {
            const isPlaintiff =
                caseDoc.plaintiff === currentUserId ||
                caseDoc.plaintiff?._id === currentUserId;
            const isDefendant =
                caseDoc.defendant === currentUserId ||
                caseDoc.defendant?._id === currentUserId;

            if (isPlaintiff && caseDoc.plaintiffLawyer) {
                return {
                    id: caseDoc.plaintiffLawyer?._id || caseDoc.plaintiffLawyer,
                    name: caseDoc.plaintiffLawyer?.name || 'Your Lawyer',
                    role: 'LAWYER',
                };
            }
            if (isDefendant && caseDoc.defendantLawyer) {
                return {
                    id: caseDoc.defendantLawyer?._id || caseDoc.defendantLawyer,
                    name: caseDoc.defendantLawyer?.name || 'Your Lawyer',
                    role: 'LAWYER',
                };
            }
        } else if (user.role === 'LAWYER') {
            const isPlaintiffLawyer =
                caseDoc.plaintiffLawyer === currentUserId ||
                caseDoc.plaintiffLawyer?._id === currentUserId;
            const isDefendantLawyer =
                caseDoc.defendantLawyer === currentUserId ||
                caseDoc.defendantLawyer?._id === currentUserId;

            if (isPlaintiffLawyer) {
                // Pro bono case: chat partner is the police station (plaintiff)
                if (caseDoc.isProBono) {
                    return {
                        id: caseDoc.plaintiff?._id || caseDoc.plaintiff,
                        name: caseDoc.plaintiff?.name || 'Police Station',
                        role: 'POLICE_STATION',
                    };
                }
                // Regular case: chat partner is the client (plaintiff)
                if (caseDoc.plaintiff) {
                    return {
                        id: caseDoc.plaintiff?._id || caseDoc.plaintiff,
                        name: caseDoc.plaintiff?.name || 'Your Client',
                        role: 'CLIENT',
                    };
                }
            }
            if (isDefendantLawyer && caseDoc.defendant) {
                return {
                    id: caseDoc.defendant?._id || caseDoc.defendant,
                    name: caseDoc.defendant?.name || 'Your Client',
                    role: 'CLIENT',
                };
            }
        } else if (user.role === 'POLICE_STATION') {
            // Police station sees the assigned lawyer as their chat partner (pro bono)
            const isCreator =
                caseDoc.createdBy === currentUserId ||
                caseDoc.createdBy?._id === currentUserId ||
                caseDoc.plaintiff === currentUserId ||
                caseDoc.plaintiff?._id === currentUserId;

            if (isCreator && caseDoc.isProBono && caseDoc.plaintiffLawyer) {
                return {
                    id: caseDoc.plaintiffLawyer?._id || caseDoc.plaintiffLawyer,
                    name: caseDoc.plaintiffLawyer?.name || 'Assigned Lawyer',
                    role: 'LAWYER',
                };
            }
        }
        return null;
    }, [user, currentUserId]);


    /**
     * Fetch cases and build the conversation list plus last-message previews.
     */
    const fetchConversations = useCallback(async () => {
        if (!user || !['CLIENT', 'LAWYER', 'POLICE_STATION'].includes(user.role)) return;
        try {
            setLoading(true);
            const { data: cases } = await api.get('/cases');
            const caseList = Array.isArray(cases) ? cases : (cases.cases || cases.data || []);

            const convs = [];
            const lastMsgMap = {};

            await Promise.all(
                caseList.map(async (c) => {
                    const partner = derivePartner(c);
                    if (!partner) return;

                    let lastMessage = null;
                    try {
                        const { data: msgs } = await api.get(`/chat/${c._id}?partnerId=${partner.id}`);
                        if (Array.isArray(msgs) && msgs.length > 0) {
                            lastMessage = msgs[msgs.length - 1];
                        }
                    } catch {
                        // case has no messages yet — that's fine
                    }

                    convs.push({
                        caseId: c._id,
                        caseTitle: c.title || c.caseNumber || `Case #${c._id.slice(-6)}`,
                        partner,
                        lastMessage,
                    });

                    if (lastMessage) {
                        lastMsgMap[c._id] = lastMessage;
                    }
                })
            );

            setConversations(convs);
            setLastMessages(lastMsgMap);
        } catch (err) {
            console.error('useChat: failed to fetch conversations', err);
        } finally {
            setLoading(false);
        }
    }, [user, derivePartner]);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    /**
     * Called when a new socket message arrives for caseId while the popup is closed
     * or a different conversation is selected.
     */
    const incrementUnread = useCallback((caseId, message) => {
        setUnreadCounts((prev) => ({
            ...prev,
            [caseId]: (prev[caseId] || 0) + 1,
        }));
        setLastMessages((prev) => ({ ...prev, [caseId]: message }));
    }, []);

    const markAsRead = useCallback((caseId) => {
        setUnreadCounts((prev) => ({ ...prev, [caseId]: 0 }));
    }, []);

    /**
     * Update the last message preview when a message is sent or received in ChatWindow.
     */
    const updateLastMessage = useCallback((caseId, message) => {
        setLastMessages((prev) => ({ ...prev, [caseId]: message }));
    }, []);

    const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

    return {
        conversations,
        loading,
        unreadCounts,
        totalUnread,
        lastMessages,
        markAsRead,
        updateLastMessage,
        incrementUnread,
        refreshConversations: fetchConversations,
    };
};

export default useChat;
