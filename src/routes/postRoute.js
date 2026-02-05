const express = require('express');
const router = express.Router();
const controller = require('../controllers/postController');
const verifyToken = require('../middlewares/auth');

router.get('/', controller.getPosts);
router.post('/', verifyToken, controller.createPost);
router.get('/:id', controller.getPostDetail);

module.exports = router;