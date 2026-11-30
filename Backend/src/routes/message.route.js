const express = require('express');
const router = express.Router();

// Both functions imported via Destructuring
const { sendMessage, getMessages } = require('../controllers/message.controller');

// Routes mapping
router.get('/:id', getMessages);
router.post('/send/:id', sendMessage);
router.post('/:id', sendMessage); // Optional fallback route

module.exports = router;