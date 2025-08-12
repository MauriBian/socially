const express = require('express');
const router = express.Router();
const mercadolibreController = require('../controllers/mercadolibre');
const authMiddleware = require('../middlewares/auth');
const mercadolibreAuth = require('../middlewares/mercadolibreAuth');

// Middleware para todas las rutas
router.use(authMiddleware);
router.use(mercadolibreAuth);

// Rutas para categorías
router.get('/categories', mercadolibreController.getCategories);
router.get('/categories/:categoryId/attributes', mercadolibreController.getCategoryAttributes);
router.get('/categories/:categoryId/required-attributes', mercadolibreController.getRequiredAttributes);
router.get('/categories/:categoryId/variations', mercadolibreController.getItemVariations);

// Rutas para predicción y validación
router.get('/predict-category', mercadolibreController.predictCategory);
router.post('/validate', mercadolibreController.validateProduct);

// Rutas para configuración
router.get('/listing-types', mercadolibreController.getListingTypes);
router.get('/currencies', mercadolibreController.getCurrencies);
router.get('/shipping-methods', mercadolibreController.getShippingMethods);

// Rutas para generación de contenido
router.post('/generate/description', mercadolibreController.generateDescription);

// Ruta para publicación
router.post('/publish', mercadolibreController.publishProduct);

// Nueva ruta para obtener la moneda del usuario
router.get('/user-currency', mercadolibreController.getUserCurrency);

// Agregar esta ruta para el autocompletado de productos
router.post('/autocomplete-product', mercadolibreController.autoCompleteProduct);

// Agregar esta nueva ruta
router.get('/search-images', mercadolibreController.searchImages);

// Agregar esta ruta para subir imágenes
router.post('/upload-image', mercadolibreController.uploadImage);

// Ruta para generar imágenes con IA
router.post('/generate-ai-images', mercadolibreController.generateImagesWithAI);

module.exports = router; 