const CaseStatus = Object.freeze({
    FILED: 'FILED',
    PENDING_ACK: 'PENDING_ACK',
    ACTIVE: 'ACTIVE',
    ADJOURNED: 'ADJOURNED',
    JUDGMENT_RESERVED: 'JUDGMENT_RESERVED',
    CLOSED: 'CLOSED',
    APPEALED: 'APPEALED'
});

module.exports = CaseStatus;
