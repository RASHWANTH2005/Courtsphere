import React, { useState, useEffect } from 'react';
import { getTransactions } from '../../../api/transaction.api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TransactionLogs = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const { data } = await getTransactions();
            setTransactions(data);
        } catch (error) {
            toast.error('Failed to load transaction logs');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500 animate-pulse">Loading transactions...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Transaction Logs</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr>
                                <th className="px-5 py-3 font-semibold">Date</th>
                                <th className="px-5 py-3 font-semibold">Payer</th>
                                <th className="px-5 py-3 font-semibold">Case</th>
                                <th className="px-5 py-3 font-semibold">Amount</th>
                                <th className="px-5 py-3 font-semibold">Status</th>
                                <th className="px-5 py-3 font-semibold">Cashfree Order ID</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-5 py-8 text-center text-gray-500">
                                        No transactions found.
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((t) => (
                                    <tr key={t._id} className="hover:bg-gray-50 transition">
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {format(new Date(t.createdAt), 'MMM d, yyyy h:mm a')}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-800">{t.payer?.name}</p>
                                            <p className="text-xs text-gray-500">{t.payer?.email}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">{t.invoiceId?.caseId?.title}</p>
                                        </td>
                                        <td className="px-5 py-4 font-bold text-gray-800">
                                            ₹{t.amount}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${t.status === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                                                    t.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 font-mono text-xs text-gray-500">
                                            {t.cashfreeOrderId}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TransactionLogs;
