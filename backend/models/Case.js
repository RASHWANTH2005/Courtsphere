const mongoose = require('mongoose');
const CaseType = require('../enums/CaseType');
const CaseStatus = require('../enums/CaseStatus');

const caseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    caseType: {
        type: String,
        enum: Object.values(CaseType),
        required: true
    },
    caseSubType: {
        type: String,
        required: true
    },
    plaintiff: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    defendant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        validate: {
            validator: function (value) {
                return this.plaintiff.toString() !== value.toString();
            },
            message: 'Plaintiff and Defendant cannot be the same user'
        }
    },
    plaintiffLawyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        validate: {
            validator: function (value) {
                // If both lawyers are present, they must be different
                if (value && this.defendantLawyer) {
                    return value.toString() !== this.defendantLawyer.toString();
                }
                return true;
            },
            message: 'Plaintiff Lawyer and Defendant Lawyer cannot be the same user'
        }
    },
    defendantLawyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        validate: {
            validator: function (value) {
                // If both lawyers are present, they must be different
                if (value && this.plaintiffLawyer) {
                    return value.toString() !== this.plaintiffLawyer.toString();
                }
                return true;
            },
            message: 'Plaintiff Lawyer and Defendant Lawyer cannot be the same user'
        }
    },
    courtAssigned: {
        type: String,
        required: true
    },
    jurisdiction: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: Object.values(CaseStatus),
        default: CaseStatus.FILED
    },
    parentCaseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case'
    },
    isAppeal: {
        type: Boolean,
        default: false
    },
    isProBono: {
        type: Boolean,
        default: false
    },
    acknowledgmentDeadline: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes
caseSchema.index({ status: 1 });
caseSchema.index({ caseType: 1 });
caseSchema.index({ parentCaseId: 1 });
caseSchema.index({ plaintiff: 1 });
caseSchema.index({ defendant: 1 });

module.exports = mongoose.model('Case', caseSchema);
