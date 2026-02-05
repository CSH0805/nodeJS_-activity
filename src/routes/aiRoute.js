const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const aiLimiter = require("../middlewares/rateLimiter");
const verifyToken = require('../middlewares/auth');


router.post('/chat', verifyToken, aiController.chat);

module.exports = router;