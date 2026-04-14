const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    hearingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hearing'
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fileUrl: {
        type: String,
        required: true
    },
    fileName: {
        type: String,
        required: true
    },
    tag: {
        type: String,
        enum: ['DOCUMENT', 'IMAGE', 'VIDEO', 'AUDIO', 'OTHER'],
        required: true
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['SUBMITTED', 'VERIFIED', 'REJECTED'],
        default: 'SUBMITTED'
    },
    isLocked: {
        type: Boolean,
        default: false
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

evidenceSchema.index({ caseId: 1 });
evidenceSchema.index({ hearingId: 1 });

module.exports = mongoose.model('Evidence', evidenceSchema);
