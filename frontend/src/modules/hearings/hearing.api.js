import api from '../../api/axios';

// --- Hearing Module APIs ---

export const getHearingsByCaseId = (caseId) => api.get(`/hearings/case/${caseId}`);

export const scheduleHearing = (data) => api.post('/hearings', data);

export const rescheduleHearing = (id, data) => api.put(`/hearings/${id}/reschedule`, data);

export const updateHearingStatus = (id, status) => api.put(`/hearings/${id}/status`, { status });

export const lockHearing = (id) => api.patch(`/hearings/${id}/lock`);

export const updateHearingLogs = (id, logs) => api.patch(`/hearings/${id}/logs`, { logs });

export const deleteHearing = (id) => api.delete(`/hearings/${id}`);
