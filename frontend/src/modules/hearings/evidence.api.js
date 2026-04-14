import api from '../../api/axios';

// Get evidence by hearing ID
export const getEvidenceByHearingId = (hearingId) => api.get(`/evidence/hearing/${hearingId}`);

// Upload evidence to a case (and optionally a hearing)
export const uploadEvidence = (data) => api.post('/evidence', data);

// Delete evidence
export const deleteEvidence = (id) => api.delete(`/evidence/${id}`);

// Update evidence
export const updateEvidence = (id, data) => api.patch(`/evidence/${id}`, data);
