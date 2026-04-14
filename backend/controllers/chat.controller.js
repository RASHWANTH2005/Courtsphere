const ChatMessage = require('../models/ChatMessage');
const Case = require('../models/Case');

/**
 * @desc    Get chat history for a specific case
 * @route   GET /api/chat/:caseId
 * @access  Private (CLIENT & LAWYER of the specific case)
 */
const getChatHistory = async (req, res) => {
    try {
        const { caseId } = req.params;
        const userId = req.user._id || req.user.id;

        // Verify the case exists
        const caseDoc = await Case.findById(caseId);
        if (!caseDoc) {
            return res.status(404).json({ message: 'Case not found' });
        }

        // Verify user is authorized (either plaintiff/defendant, or assigned lawyer)
        const isPlaintiff = caseDoc.plaintiff?.equals(userId);
        const isDefendant = caseDoc.defendant?.equals(userId);
        const isPlaintiffLawyer = caseDoc.plaintiffLawyer?.equals(userId);
        const isDefendantLawyer = caseDoc.defendantLawyer?.equals(userId);

        if (!isPlaintiff && !isDefendant && !isPlaintiffLawyer && !isDefendantLawyer) {
            return res.status(403).json({ message: 'Not authorized to view chats for this case' });
        }

        const { partnerId } = req.query;

        const query = { caseId };
        if (partnerId && partnerId !== 'null' && partnerId !== 'undefined') {
            query.$or = [
                { senderId: userId, receiverId: partnerId },
                { senderId: partnerId, receiverId: userId }
            ];
        } else {
            query.$or = [
                { senderId: userId },
                { receiverId: userId }
            ];
        }

        // Fetch messages for this case and specific users
        const messages = await ChatMessage.find(query)
            .sort({ createdAt: 1 }) // Chronological order
            .populate('senderId', 'name role')
            .populate('receiverId', 'name role');

        res.status(200).json(messages);

    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Upload file(s) for chat
 * @route   POST /api/chat/:caseId/upload
 * @access  Private (CLIENT & LAWYER of the specific case)
 */
const uploadChatFile = async (req, res) => {
    try {
        // Assume case access is verified via middleware similar to what we did in evidence
        // We will just handle the file return since Socket.io creates the final DB object
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }

        const uploadedFiles = req.files.map(file => ({
            fileUrl: `/uploads/${file.filename}`,
            fileName: file.originalname,
            fileType: file.mimetype
        }));

        res.status(200).json(uploadedFiles);
    } catch (error) {
        console.error('Error uploading chat files:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getChatHistory,
    uploadChatFile
};
