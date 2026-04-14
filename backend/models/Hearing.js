const mongoose = require('mongoose');

const hearingSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    hearingDate: {
        type: Date,
        required: true
    },
    description: {
        type: String
    },
    logs: {
        type: String
    },
    outcome: {
        type: String
    },
    nextHearingDate: {
        type: Date,
        validate: {
            validator: function (value) {
                return !value || value > this.hearingDate;
            },
            message: 'Next hearing date must be after the current hearing date'
        }
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isLocked: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

hearingSchema.index({ caseId: 1, hearingDate: 1 });

module.exports = mongoose.model('Hearing', hearingSchema);
