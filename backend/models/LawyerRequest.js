const mongoose = require('mongoose');

const lawyerRequestSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lawyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    side: {
        type: String,
        enum: ['PLAINTIFF', 'DEFENDANT'],
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
        default: 'PENDING'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Prevent duplicate requests
lawyerRequestSchema.index({ caseId: 1, lawyerId: 1, side: 1 }, { unique: true });

module.exports = mongoose.model('LawyerRequest', lawyerRequestSchema);
