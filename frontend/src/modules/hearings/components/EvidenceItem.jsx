import { ROLE } from '../../../constants/roles';

const EvidenceItem = ({ evidence, user, onDelete, onUpdate }) => {

    const getTagStyles = (tag) => {
        switch (tag) {
            case 'DOCUMENT': return 'bg-blue-100 text-blue-700';
            case 'IMAGE': return 'bg-purple-100 text-purple-700';
            case 'VIDEO': return 'bg-indigo-100 text-indigo-700';
            case 'AUDIO': return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-200 text-gray-700';
        }
    };

    const isUploader = user && (evidence.uploadedBy?._id === user._id || evidence.uploadedBy === user._id);
    const canDelete = isUploader;

    return (
        <div className="bg-white p-4 rounded-lg border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm hover:shadow-md transition-shadow duration-200 gap-4">

            <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* File Icon */}
                <div className="p-3 bg-indigo-50 text-indigo-500 rounded-lg mt-1 shrink-0">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-bold text-gray-800 truncate" title={evidence.fileName}>{evidence.fileName}</p>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getTagStyles(evidence.tag)}`}>
                            {evidence.tag}
                        </span>
                    </div>

                    <p className="text-xs text-gray-600 mb-2 leading-relaxed">{evidence.description}</p>

                    <div className="text-[11px] text-gray-400 flex flex-wrap items-center gap-1.5 font-medium">
                        <span>By: <span className="text-gray-600">{evidence.uploadedBy?.name || 'Unknown'}</span></span>
                        <span>•</span>
                        <span>{new Date(evidence.createdAt || evidence.uploadedAt).toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-row md:flex-col items-center gap-2 w-full md:w-auto mt-2 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-gray-100">
                <a
                    href={evidence.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full md:w-auto text-center text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-md transition"
                >
                    View
                </a>

                {canDelete && onUpdate && (
                    <button
                        onClick={() => onUpdate(evidence)}
                        className="w-full md:w-auto text-center text-xs font-bold uppercase tracking-wider bg-orange-50 text-orange-600 hover:bg-orange-100 px-4 py-2 rounded-md transition"
                    >
                        Update
                    </button>
                )}

                {canDelete && (
                    <button
                        onClick={() => onDelete(evidence._id)}
                        className="w-full md:w-auto text-center text-xs font-bold uppercase tracking-wider bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-md transition"
                    >
                        Delete
                    </button>
                )}
            </div>

        </div>
    );
};

export default EvidenceItem;
