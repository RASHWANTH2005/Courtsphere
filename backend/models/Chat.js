const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const chatSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    participants: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],
        validate: {
            validator: function (val) {
                return val && val.length >= 2;
            },
            message: 'Chat must have at least 2 participants'
        }
    },
    messages: [messageSchema]
}, {
    timestamps: true
});

chatSchema.index({ caseId: 1 });

module.exports = mongoose.model('Chat', chatSchema);
