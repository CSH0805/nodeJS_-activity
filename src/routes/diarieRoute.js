const express = require('express');
const router = express.Router();
const diarieController = require('../controllers/diarieControllers')
const aiLimiter = require('../middlewares/rateLimiter');
const verifyToken = require('../middlewares/auth');

router.post('/', aiLimiter,verifyToken ,diarieController.writeDiary)

//템플리처 얼마나 다른 소리를 할거냐

module.exports = router;