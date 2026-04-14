const mongoose = require('mongoose');
const InvoiceItemType = require('../enums/InvoiceItemType');
const InvoiceApprovalStatus = require('../enums/InvoiceApprovalStatus');
const PaymentStatus = require('../enums/PaymentStatus');

const invoiceItemSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: Object.values(InvoiceItemType),
        required: true
    },
    description: {
        type: String
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    payableTo: {
        type: String,
        enum: ['LAWYER', 'COURT'],
        required: true
    }
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
    caseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Case',
        required: true
    },
    hearingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hearing'
    },
    generatedBy: {
        type: String,
        enum: ['LAWYER', 'COURT_USER'],
        required: true
    },
    items: {
        type: [invoiceItemSchema],
        validate: {
            validator: function (val) {
                return val && val.length > 0;
            },
            message: 'Invoice must contain at least one item'
        }
    },
    dueDate: {
        type: Date,
        required: true,
        // Default to a week from now if not explicitly set
        default: () => new Date(+new Date() + 7 * 24 * 60 * 60 * 1000)
    },
    taxAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        default: 0
    },
    approvalStatus: {
        type: String,
        enum: Object.values(InvoiceApprovalStatus),
        default: InvoiceApprovalStatus.PENDING
    },
    paymentStatus: {
        type: String,
        enum: Object.values(PaymentStatus),
        default: PaymentStatus.PENDING
    }
}, {
    timestamps: true
});

// Indexes
invoiceSchema.index({ caseId: 1 });
invoiceSchema.index({ approvalStatus: 1 });
invoiceSchema.index({ paymentStatus: 1 });

// Middleware to calculate totalAmount before saving
invoiceSchema.pre('save', function () {
    if (this.items && this.items.length > 0) {
        let subtotal = this.items.reduce((total, item) => total + item.amount, 0);
        this.totalAmount = subtotal + (this.taxAmount || 0);
    }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
