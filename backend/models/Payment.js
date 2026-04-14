const mongoose = require('mongoose');
const PaymentStatus = require('../enums/PaymentStatus');

const paymentSchema = new mongoose.Schema({
    invoiceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Invoice',
        required: true
    },
    payer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentMethod: {
        type: String,
        required: true
    },
    cashfreeOrderId: {
        type: String,
        required: true,
        unique: true
    },
    cashfreePaymentSessionId: {
        type: String
    },
    status: {
        type: String,
        enum: Object.values(PaymentStatus),
        default: PaymentStatus.PENDING
    },
    paidAt: {
        type: Date,
        required: function () { return this.status === PaymentStatus.SUCCESS; }
    }
}, {
    timestamps: true
});

paymentSchema.index({ invoiceId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
