import React, { useState, useEffect } from 'react';
import { getInvoices, createCashfreeOrder, verifyPayment } from '../../../api/invoice.api';
import toast from 'react-hot-toast';
import { load } from '@cashfreepayments/cashfree-js';
import { useAuth } from '../../../context/AuthContext';
import { ReceiptText } from 'lucide-react';

const MyInvoices = () => {
    const { user } = useAuth();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const { data } = await getInvoices();
            setInvoices(data);
        } catch (error) {
            toast.error('Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    const handlePayNow = async (invoiceId) => {
        try {
            setProcessingId(invoiceId);

            // 1. Create order on backend
            const { data } = await createCashfreeOrder(invoiceId);
            const { paymentSessionId, orderId } = data;

            // 2. Initialize Cashfree SDK
            const cashfree = await load({ mode: "sandbox" });

            let checkoutOptions = {
                paymentSessionId: paymentSessionId,
                redirectTarget: "_modal", // open in popup
            };

            // 3. Render Checkout
            cashfree.checkout(checkoutOptions).then(async (result) => {
                if (result.error) {
                    toast.error("Payment failed or cancelled");
                    console.error("Payment Error:", result.error);
                } else if (result.redirect) {
                    console.log("Redirection...");
                } else {
                    // Payment successful (or pending) in modal, let's verify
                    toast.loading("Verifying payment...", { id: 'verifyReq' });
                    try {
                        const verifyRes = await verifyPayment(invoiceId, orderId);
                        if (verifyRes.data.status === 'PAID') {
                            toast.success("Payment successful!", { id: 'verifyReq' });
                            fetchInvoices(); // Refresh list
                        } else {
                            toast.error("Payment not completed yet. Check later.", { id: 'verifyReq' });
                        }
                    } catch (err) {
                        toast.error(err.response?.data?.message || "Verification failed", { id: 'verifyReq' });
                    }
                }
                setProcessingId(null);
            });

        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to initiate payment');
            setProcessingId(null);
        }
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500 animate-pulse">Loading invoices...</div>;
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">My Invoices</h1>

            {invoices.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center flex flex-col items-center">
                    <ReceiptText className="w-12 h-12 text-gray-400 mb-3" />
                    <p className="text-gray-500 font-medium tracking-wide">No approved invoices at this time.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {invoices.map(invoice => (
                        <div key={invoice._id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100 p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-gray-900 text-xl tracking-tight">
                                        ₹{invoice.totalAmount.toLocaleString('en-IN')}
                                    </h3>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${invoice.paymentStatus === 'SUCCESS' ? 'bg-green-50 text-green-700 border-green-200' :
                                        invoice.paymentStatus === 'FAILED' ? 'bg-red-50 text-red-700 border-red-200' :
                                            'bg-yellow-50 text-yellow-700 border-yellow-200'
                                        }`}>
                                        {invoice.paymentStatus === 'SUCCESS' ? 'PAID' : invoice.paymentStatus}
                                    </span>
                                </div>

                                <div className="mb-4">
                                    <p className="text-sm font-semibold text-gray-700">Case</p>
                                    <p className="text-sm text-gray-500 line-clamp-1">{invoice.caseId?.title || 'Unknown Case'}</p>
                                </div>

                                <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-50 mb-6 max-h-32 overflow-y-auto custom-scrollbar">
                                    {invoice.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-sm py-1">
                                            <span className="text-gray-600 font-medium">{item.description}</span>
                                            <span className="text-gray-800 font-bold">₹{item.amount.toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                    {invoice.taxAmount > 0 && (
                                        <div className="flex justify-between items-center text-sm py-1 border-t border-gray-100 mt-1 pt-2">
                                            <span className="text-gray-500 font-medium">Tax</span>
                                            <span className="text-gray-600 font-bold">₹{invoice.taxAmount.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {invoice.paymentStatus !== 'SUCCESS' && invoice.approvalStatus === 'APPROVED' && user?.role !== 'LAWYER' && (
                                <button
                                    onClick={() => handlePayNow(invoice._id)}
                                    disabled={processingId === invoice._id}
                                    className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {processingId === invoice._id ? (
                                        <><span>Processing...</span></>
                                    ) : (
                                        <><span>Pay Now with Cashfree</span> <span>→</span></>
                                    )}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyInvoices;
