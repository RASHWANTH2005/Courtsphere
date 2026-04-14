const express = require('express');
const router = express.Router();
const {
    getInvoices,
    createInvoice,
    addCourtFee,
    approveInvoice,
    createCashfreeOrder,
    verifyPayment
} = require('../controllers/invoice.controller');
const verifyToken = require('../middleware/verifyToken');
const authorizeRoles = require('../middleware/authorizeRoles');
const Role = require('../enums/Role');

router.get('/', verifyToken, getInvoices);

router.post(
    '/',
    verifyToken,
    authorizeRoles(Role.LAWYER, Role.COURT_USER),
    createInvoice
);

router.patch(
    '/:id/court-fee',
    verifyToken,
    authorizeRoles(Role.COURT_USER),
    addCourtFee
);

router.patch(
    '/:id/approve',
    verifyToken,
    authorizeRoles(Role.FINANCIAL_ADMIN),
    approveInvoice
);

router.post(
    '/:id/create-cashfree-order',
    verifyToken,
    authorizeRoles(Role.CLIENT),
    createCashfreeOrder
);

router.post(
    '/:id/verify-payment',
    verifyToken,
    authorizeRoles(Role.CLIENT),
    verifyPayment
);

module.exports = router;
