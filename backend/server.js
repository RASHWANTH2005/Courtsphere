const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const ChatMessage = require('./models/ChatMessage');

// Load env vars
dotenv.config();

// Connect to database
if (process.env.MONGO_URI) {
    connectDB();
} else {
    console.warn('MONGO_URI is not defined in .env file. Database connection skipped.');
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PATCH", "DELETE"]
    }
});

io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error('Authentication error'));
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = decoded;
        next();
    } catch (err) {
        next(new Error('Authentication error'));
    }
});

io.on("connection", (socket) => {
    socket.on("joinRoom", ({ roomId }) => {
        // Room ID format: case_<caseId>
        socket.join(roomId);
    });

    socket.on("sendMessage", async ({ roomId, message, receiverId, files }) => {
        try {
            const caseId = roomId.split('_')[2];

            // Store message in DB
            const chatMsg = await ChatMessage.create({
                caseId,
                senderId: socket.user.id,
                receiverId,
                message: message || '',
                files: files || []
            });

            // Populate sender before broadcasting to room
            const populatedMsg = await ChatMessage.findById(chatMsg._id)
                .populate('senderId', 'name role')
                .populate('receiverId', 'name role');

            io.to(roomId).emit("receiveMessage", populatedMsg);
        } catch (err) {
            console.error('Socket message save error:', err);
        }
    });
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/cases', require('./routes/case.routes'));
app.use('/api/cases/:id/appeal', require('./routes/appeal.routes'));
app.use('/api/lawyer-requests', require('./routes/lawyerRequest.routes'));
app.use('/api/hearings', require('./routes/hearing.routes'));
app.use('/api/invoices', require('./routes/invoice.routes'));
app.use('/api/transactions', require('./routes/transaction.routes'));
app.use('/api/evidence', require('./routes/evidence.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

// Basic route
app.get('/', (req, res) => {
    res.send('API is running...');
});

app.use('/api/chat', require('./routes/chat.routes'));
app.use('/api/client', require('./routes/client.routes'));
app.use('/api/lawyer', require('./routes/lawyer.routes'));
// app.use('/api/cases', require('./routes/caseRoutes'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
