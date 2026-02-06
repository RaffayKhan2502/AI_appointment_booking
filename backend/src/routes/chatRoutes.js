const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const verifyToken = require('../middleware/auth');

router.post('/token', verifyToken, chatController.getToken);
router.post('/message', verifyToken, chatController.sendMessage);
router.get('/history', verifyToken, chatController.getHistory);

module.exports = router;
