const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Case = require('../models/Case');
const CaseStatus = require('../enums/CaseStatus');
const InvoiceApprovalStatus = require('../enums/InvoiceApprovalStatus');
const PaymentStatus = require('../enums/PaymentStatus');
const InvoiceItemType = require('../enums/InvoiceItemType');
const Role = require('../enums/Role');
const axios = require('axios');
const crypto = require('crypto');

// Cashfree Configuration - to be set in .env
const CF_APP_ID = process.env.CASHFREE_APP_ID;
const CF_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CF_API_URL = process.env.CASHFREE_API_URL;
const CF_API_VERSION = "2023-08-01";

/**
 * @desc    Get Invoices based on role
 * @route   GET /api/invoices
 * @access  Private
 */
const getInvoices = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const role = req.user.role;
        let query = {};

        if (role === Role.CLIENT) {
            // Clients can only see approved invoices for their cases
            const cases = await Case.find({ $or: [{ plaintiff: userId }, { defendant: userId }] });
            const caseIds = cases.map(c => c._id);
            query = { caseId: { $in: caseIds }, approvalStatus: InvoiceApprovalStatus.APPROVED };
        } else if (role === Role.LAWYER) {
            // Lawyers see invoices for cases they are assigned to
            const cases = await Case.find({ $or: [{ plaintiffLawyer: userId }, { defendantLawyer: userId }] });
            const caseIds = cases.map(c => c._id);
            query = { caseId: { $in: caseIds } };
        } else if (role === Role.COURT_USER) {
            // Court users see all invoices for now or specific to their court
        } else if (role === Role.FINANCIAL_ADMIN || role === Role.ADMIN) {
            // See all invoices
        }

        const invoices = await Invoice.find(query)
            .sort({ createdAt: -1 })
            .populate('caseId', 'title caseType status plaintiff defendant');

        res.status(200).json(invoices);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error fetching invoices' });
    }
};

/**
 * @desc    Create a lawyer fee invoice for a case
 * @route   POST /api/invoices
 * @access  Private (LAWYER / COURT_USER)
 */
const createInvoice = async (req, res) => {
    try {
        const { caseId, amount, description, side, dueDate, taxAmount } = req.body;

        if (!caseId || amount === undefined || !side) {
            return res.status(400).json({ message: 'caseId, amount, and side are required' });
        }
        if (!['PLAINTIFF', 'DEFENDANT'].includes(side)) {
            return res.status(400).json({ message: 'side must be PLAINTIFF or DEFENDANT' });
        }
        if (typeof amount !== 'number' || amount < 0) {
            return res.status(400).json({ message: 'amount must be a non-negative number' });
        }

        const caseDoc = req.case || await Case.findById(caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        if (caseDoc.status === CaseStatus.CLOSED || caseDoc.status === CaseStatus.APPEALED) {
            return res.status(400).json({ message: 'Cannot create invoice for a closed or appealed case' });
        }

        const userId = req.user._id || req.user.id;
        const isLawyer = req.user.role === Role.LAWYER;

        if (isLawyer) {
            if (side === 'PLAINTIFF' && !caseDoc.plaintiffLawyer?.equals(userId)) {
                return res.status(403).json({ message: 'You are not the plaintiff lawyer for this case' });
            }
            if (side === 'DEFENDANT' && !caseDoc.defendantLawyer?.equals(userId)) {
                return res.status(403).json({ message: 'You are not the defendant lawyer for this case' });
            }
        }

        const generatedBy = isLawyer ? 'LAWYER' : 'COURT_USER';
        const payableTo = isLawyer ? 'LAWYER' : 'COURT';

        const invoice = await Invoice.create({
            caseId,
            generatedBy,
            dueDate: dueDate ? new Date(dueDate) : undefined,
            taxAmount: taxAmount || 0,
            items: [
                {
                    type: InvoiceItemType.LAWYER_FEE,
                    description: description || 'Legal fee',
                    amount,
                    payableTo
                }
            ],
            approvalStatus: InvoiceApprovalStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING
        });

        res.status(201).json(invoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during invoice creation' });
    }
};

/**
 * @desc    COURT_USER adds a court fee item to an existing invoice
 * @route   PATCH /api/invoices/:id/court-fee
 * @access  Private (COURT_USER only)
 */
const addCourtFee = async (req, res) => {
    try {
        const { courtFee, description } = req.body;

        if (courtFee === undefined || typeof courtFee !== 'number' || courtFee < 0) {
            return res.status(400).json({ message: 'courtFee must be a non-negative number' });
        }

        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        if (invoice.approvalStatus !== InvoiceApprovalStatus.PENDING) {
            return res.status(400).json({ message: 'Court fee can only be added to a PENDING invoice' });
        }

        invoice.items.push({
            type: InvoiceItemType.COURT_FEE,
            description: description || 'Court fee',
            amount: courtFee,
            payableTo: 'COURT'
        });

        await invoice.save();

        res.status(200).json(invoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during court fee update' });
    }
};

/**
 * @desc    FINANCIAL_ADMIN approves or rejects an invoice
 * @route   PATCH /api/invoices/:id/approve
 * @access  Private (FINANCIAL_ADMIN only)
 */
const approveInvoice = async (req, res) => {
    try {
        const { status } = req.body; // 'APPROVED' or 'REJECTED'
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        if (invoice.approvalStatus !== InvoiceApprovalStatus.PENDING) {
            return res.status(400).json({ message: `Invoice is already ${invoice.approvalStatus}` });
        }

        if (status === InvoiceApprovalStatus.REJECTED) {
            invoice.approvalStatus = InvoiceApprovalStatus.REJECTED;
        } else {
            invoice.approvalStatus = InvoiceApprovalStatus.APPROVED;
        }

        await invoice.save();

        res.status(200).json(invoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during invoice approval' });
    }
};

/**
 * @desc    Initialize a Cashfree payment session
 * @route   POST /api/invoices/:id/create-cashfree-order
 * @access  Private (CLIENT)
 */
const createCashfreeOrder = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        if (invoice.approvalStatus !== InvoiceApprovalStatus.APPROVED) {
            return res.status(400).json({ message: 'Invoice must be APPROVED before payment' });
        }

        if (invoice.paymentStatus === PaymentStatus.SUCCESS) {
            return res.status(400).json({ message: 'Invoice is already paid' });
        }

        const caseDoc = await Case.findById(invoice.caseId).populate('plaintiff defendant');
        const userId = req.user._id || req.user.id;

        const isPlaintiff = caseDoc.plaintiff?._id.equals(userId);
        const isDefendant = caseDoc.defendant?._id.equals(userId);

        if (!isPlaintiff && !isDefendant) {
            return res.status(403).json({ message: 'Only the plaintiff or defendant can pay this invoice' });
        }

        const customerInfo = isPlaintiff ? caseDoc.plaintiff : caseDoc.defendant;

        const orderId = `ORDER_${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

        // 1. Call Cashfree to create order
        const cfData = {
            order_id: orderId,
            order_amount: invoice.totalAmount,
            order_currency: "INR",
            customer_details: {
                customer_id: userId.toString(),
                customer_email: customerInfo.email || "customer@example.com",
                customer_phone: customerInfo.phoneNumber || "9999999999",
                customer_name: customerInfo.name || "Customer"
            },
            order_meta: {
                return_url: `http://localhost:5173/client/invoices?order_id={order_id}`
            }
        };

        const response = await axios.post(`${CF_API_URL}/orders`, cfData, {
            headers: {
                "x-client-id": CF_APP_ID,
                "x-client-secret": CF_SECRET_KEY,
                "x-api-version": CF_API_VERSION,
                "Content-Type": "application/json"
            }
        });

        const paymentSessionId = response.data.payment_session_id;

        // 2. Create Payment record in DB (PENDING)
        await Payment.create({
            invoiceId: invoice._id,
            payer: userId,
            amount: invoice.totalAmount,
            paymentMethod: 'CASHFREE',
            cashfreeOrderId: orderId,
            cashfreePaymentSessionId: paymentSessionId,
            status: PaymentStatus.PENDING
        });

        res.status(200).json({
            paymentSessionId,
            orderId
        });

    } catch (error) {
        console.error("Cashfree Order Error:", error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to create payment order' });
    }
};

/**
 * @desc    Verify Cashfree payment status after completion
 * @route   POST /api/invoices/:id/verify-payment
 * @access  Private (CLIENT)
 */
const verifyPayment = async (req, res) => {
    try {
        const { orderId } = req.body;
        if (!orderId) return res.status(400).json({ message: 'orderId is required' });

        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        const paymentRecord = await Payment.findOne({ cashfreeOrderId: orderId });
        if (!paymentRecord) return res.status(404).json({ message: 'Payment record not found' });

        // Call Cashfree to check order status
        const response = await axios.get(`${CF_API_URL}/orders/${orderId}`, {
            headers: {
                "x-client-id": CF_APP_ID,
                "x-client-secret": CF_SECRET_KEY,
                "x-api-version": CF_API_VERSION
            }
        });

        const orderStatus = response.data.order_status;

        if (orderStatus === 'PAID') {
            paymentRecord.status = PaymentStatus.SUCCESS;
            paymentRecord.paidAt = new Date();
            await paymentRecord.save();

            invoice.paymentStatus = PaymentStatus.SUCCESS;
            await invoice.save();

            return res.status(200).json({ message: 'Payment verified successfully', status: 'PAID' });
        } else {
            paymentRecord.status = PaymentStatus.FAILED;
            await paymentRecord.save();
            return res.status(400).json({ message: `Payment failed or unverified. Status: ${orderStatus}`, status: orderStatus });
        }

    } catch (error) {
        console.error("Cashfree Verify Error:", error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to verify payment' });
    }
};

module.exports = {
    getInvoices,
    createInvoice,
    addCourtFee,
    approveInvoice,
    createCashfreeOrder,
    verifyPayment
};
