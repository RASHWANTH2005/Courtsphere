const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const upload = require('../middleware/upload');
const { getChatHistory, uploadChatFile } = require('../controllers/chat.controller');

router.get('/:caseId', verifyToken, getChatHistory);

router.post('/:caseId/upload', verifyToken, upload.array('files', 5), uploadChatFile);

module.exports = router;
