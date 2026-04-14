const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        default: ''
    },
    files: [{
        fileUrl: String,
        fileName: String,
        fileType: String
    }]
}, {
    timestamps: true
});

// Optional indexing for faster lookup by case
chatMessageSchema.index({ caseId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
