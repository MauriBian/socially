const express = require('express');
const router = express.Router();
const recommendationsController = require('../controllers/recommendations');
const authMiddleware = require('../middlewares/auth');
const recommendationService = require('../service/recommendations');

router.get('/ecommerce-tips', authMiddleware, recommendationsController.getEcommerceAITips);

router.get('/mercadolibre-sessions', authMiddleware, async (req, res) => {
  try {
    const sessions = await recommendationService.getMercadoLibreSessions(req.user);
    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesiones',
      error: error.message
    });
  }
});

module.exports = router; 