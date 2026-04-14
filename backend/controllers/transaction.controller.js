const Payment = require('../models/Payment');
const Role = require('../enums/Role');

/**
 * @desc    Get all transaction logs
 * @route   GET /api/transactions
 * @access  Private (CLIENT sees own, FINANCIAL_ADMIN sees all)
 */
const getTransactions = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const role = req.user.role;
        let query = {};

        if (role === Role.CLIENT) {
            query = { payer: userId };
        } else if (role === Role.LAWYER) {
            // Lawyers can see transactions for invoices on cases they are assigned to
            const Case = require('../models/Case');
            const Invoice = require('../models/Invoice');

            const cases = await Case.find({ $or: [{ plaintiffLawyer: userId }, { defendantLawyer: userId }] });
            const caseIds = cases.map(c => c._id);
            const invoices = await Invoice.find({ caseId: { $in: caseIds } });
            const invoiceIds = invoices.map(i => i._id);

            query = { invoiceId: { $in: invoiceIds } };
        } else if (role !== Role.FINANCIAL_ADMIN && role !== Role.ADMIN) {
            return res.status(403).json({ message: 'Not authorized to view transactions' });
        }

        const transactions = await Payment.find(query)
            .sort({ createdAt: -1 })
            .populate({
                path: 'invoiceId',
                select: 'caseId totalAmount approvalStatus paymentStatus generatedBy',
                populate: {
                    path: 'caseId',
                    select: 'title _id'
                }
            })
            .populate('payer', 'name email');

        res.status(200).json(transactions);
    } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ message: 'Server Error fetching transactions' });
    }
};

module.exports = {
    getTransactions
};
