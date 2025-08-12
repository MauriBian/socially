const express = require('express');
const router = express.Router();
const channelController = require('../controllers/channel');
const authMiddleware = require('../middlewares/auth');
const mercadolibreAuth = require('../middlewares/mercadolibreAuth');

router.get('/mercadolibre/config', authMiddleware, channelController.getMercadoLibreConfig);
router.put('/mercadolibre/config', authMiddleware, channelController.updateMercadoLibreConfig);
router.post('/mercadolibre/assistant', authMiddleware, channelController.setMercadoLibreAssistant);
router.post('/mercadolibre/toggle', authMiddleware, channelController.toggleMercadoLibreChannel);
router.post('/mercadolibre/answer', authMiddleware, channelController.sendAnswerToML);
router.get('/mercadolibre/callback', authMiddleware, channelController.handleMercadoLibreCallback);
router.post('/mercadolibre/token', authMiddleware, channelController.exchangeCodeForToken);
router.get('/mercadolibre/token', [authMiddleware, mercadolibreAuth], channelController.getToken);

module.exports = router; 