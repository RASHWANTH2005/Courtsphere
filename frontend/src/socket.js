import { io } from "socket.io-client";

export const getSocket = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    return io("http://localhost:5000", {
        auth: {
            token
        }
    });
};
