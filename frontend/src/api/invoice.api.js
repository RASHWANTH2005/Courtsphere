import api from './axios';

export const getInvoices = () => api.get('/invoices');

export const createInvoice = (data) => api.post('/invoices', data);

export const approveInvoice = (id, status) => api.patch(`/invoices/${id}/approve`, { status });

export const createCashfreeOrder = (id) => api.post(`/invoices/${id}/create-cashfree-order`);

export const verifyPayment = (id, orderId) => api.post(`/invoices/${id}/verify-payment`, { orderId });
