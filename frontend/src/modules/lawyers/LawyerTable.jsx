import React from 'react';
import { Star } from 'lucide-react';

const LawyerTable = ({ lawyers, onRequest }) => {
    return (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500 font-semibold">
                    <tr>
                        <th className="px-6 py-4 rounded-tl-xl whitespace-nowrap">Name</th>
                        <th className="px-6 py-4 whitespace-nowrap">Specialization</th>
                        <th className="px-6 py-4 whitespace-nowrap">Experience</th>
                        <th className="px-6 py-4 whitespace-nowrap">Rating</th>
                        <th className="px-6 py-4 rounded-tr-xl text-right whitespace-nowrap">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {lawyers.map((lawyer) => (
                        <tr key={lawyer._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-gray-800">{lawyer.name}</td>
                            <td className="px-6 py-4">
                                <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide">
                                    {lawyer.specialization || 'General'}
                                </span>
                            </td>
                            <td className="px-6 py-4">{lawyer.experienceYears ? `${lawyer.experienceYears} Years` : 'N/A'}</td>
                            <td className="px-6 py-4">
                                {lawyer.rating ? (
                                    <div className="flex items-center gap-1">
                                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                        <span className="font-medium text-gray-700">{lawyer.rating}</span>
                                    </div>
                                ) : 'Not Rated'}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button
                                    onClick={() => onRequest(lawyer)}
                                    disabled={lawyer.requested}
                                    className="bg-indigo-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    {lawyer.requested ? 'Request Sent' : 'Request Lawyer'}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {lawyers.length === 0 && (
                <div className="p-8 text-center text-gray-500 italic">
                    No lawyers available matching your criteria.
                </div>
            )}
        </div>
    );
};

export default LawyerTable;
