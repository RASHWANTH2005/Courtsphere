import api from './axios';

// --- Case Module APIs ---

export const createCase = (caseData) => api.post('/cases', caseData);

export const getCases = (filters = {}) => api.get('/cases', { params: filters });

export const getCaseById = (id) => api.get(`/cases/${id}`);

export const acknowledgeCase = (id) => api.put(`/cases/${id}/acknowledge`);

export const updateCaseStatus = (id, status) => api.put(`/cases/${id}/status`, { status });

export const validateDefendantAadhaar = (aadhaarNumber) =>
    api.post('/cases/validate-defendant', { aadhaarNumber });

// --- Lawyer Request APIs ---

export const getLawyerRequests = (filters = {}) => api.get('/lawyer-requests', { params: filters });

export const requestLawyer = (caseId, body) => api.post(`/lawyer-requests/${caseId}`, body);

export const acceptLawyerRequest = (requestId) => api.put(`/lawyer-requests/${requestId}/accept`);

export const rejectLawyerRequest = (requestId) => api.put(`/lawyer-requests/${requestId}/reject`);

// --- Appeal API ---
export const fileAppeal = (caseId, body) => api.post(`/cases/${caseId}/appeal`, body);
