const express = require('express');
const subscriptionController = require('../controllers/subscription');
const router = express.Router();

// Subscribe to a plan
router.post('/subscribe', subscriptionController.subscribeUser);

// Get available plans
router.get('/plans', subscriptionController.getPlans);

module.exports = router;