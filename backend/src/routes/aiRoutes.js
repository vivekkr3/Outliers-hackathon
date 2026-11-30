const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// Open to application workflow (optionally authenticated if present)
router.post('/guidance', aiController.getGuidance);
router.post('/ai/chat', aiController.chat);

module.exports = router;
