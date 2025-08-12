const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const channelRoutes = require('./channel');
const assistantRoutes = require('./assistant');
const questionRoutes = require('./question');
const mercadolibreRoutes = require('./mercadolibre');

// Rutas principales
router.use('/auth', authRoutes);
router.use('/channel', channelRoutes);
router.use('/assistant', assistantRoutes);
router.use('/question', questionRoutes);
router.use('/ml', mercadolibreRoutes); // Agregar rutas de MercadoLibre

module.exports = router; 