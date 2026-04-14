import { useEffect, useState } from 'react';
import { getSocket } from '../../../socket';

const useChatSocket = (roomId, onMessageReceived) => {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!roomId) return;
        const newSocket = getSocket();
        if (!newSocket) return;

        setSocket(newSocket);

        newSocket.on('connect', () => {
            setIsConnected(true);
            newSocket.emit('joinRoom', { roomId });
        });

        newSocket.on('disconnect', () => {
            setIsConnected(false);
        });

        newSocket.on('receiveMessage', (message) => {
            if (onMessageReceived) {
                onMessageReceived(message);
            }
        });

        return () => {
            newSocket.off('receiveMessage');
            newSocket.disconnect();
        };
    }, [roomId]);

    const sendMessage = (payload) => {
        if (socket && isConnected) {
            socket.emit('sendMessage', { roomId, ...payload });
        }
    };

    return { isConnected, sendMessage };
};

export default useChatSocket;
