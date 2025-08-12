const express = require('express');
const router = express.Router();
const questionController = require('../controllers/question');
const authMiddleware = require('../middlewares/auth');

router.get('/latest', authMiddleware, questionController.getLatestQuestions);

module.exports = router; 


module.exports = router;