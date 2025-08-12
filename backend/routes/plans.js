router = require('express').Router();
const plansController = require('../controllers/plans');
const authMiddleware = require('../middlewares/auth');

router.get('/', plansController.getAllPlans);
router.get('/:planId', authMiddleware,plansController.getPlan);

router.post('/subscribe', plansController.subscribe);

module.exports = router;