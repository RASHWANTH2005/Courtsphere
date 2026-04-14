import React from 'react';

const LawyerRequestStatusBadge = ({ status }) => {
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-700';

    if (status === 'PENDING') {
        bgColor = 'bg-yellow-100';
        textColor = 'text-yellow-800';
    } else if (status === 'ACCEPTED') {
        bgColor = 'bg-green-100';
        textColor = 'text-green-800';
    } else if (status === 'REJECTED') {
        bgColor = 'bg-red-100';
        textColor = 'text-red-800';
    }

    return (
        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm ${bgColor} ${textColor}`}>
            {status}
        </span>
    );
};

export default LawyerRequestStatusBadge;
