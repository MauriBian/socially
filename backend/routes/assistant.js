const express = require('express');
const assistantController = require('../controllers/assistant');
const router = express.Router();
const authMiddleware = require('../middlewares/auth');
const multer = require('multer');
const storage = multer.memoryStorage();
const assistantService = require('../service/assistant');

const upload = multer(storage); // especifica el directorio donde se guardarán los archivos temporales

router.post('/create', authMiddleware, assistantController.createAssistant);
router.post('/create-knowledge-base', authMiddleware, upload.array('files'), assistantController.createKnowledgeBase);
router.post('/upload-files/:id', authMiddleware, upload.array('files'), assistantController.uploadFiles);
router.get('/knowledge-base', authMiddleware, assistantController.getKnowledgeBase);
router.delete('/knowledge-base/:id', authMiddleware, assistantController.deleteKnowledgeBase);
router.post('/knowledge-base/name', authMiddleware, assistantController.editKnowledgeBaseName);
router.get('/knowledge-base/:id/files', authMiddleware, assistantController.getKnowledgeBaseFiles);
router.delete('/knowledge-base/:knowledgeId/files/:fileId', authMiddleware, assistantController.deleteFile);
router.post('/knowledge-base/:knowledgeId/files/:fileId', authMiddleware, assistantController.editFileName);

router.get('/assistants', authMiddleware, assistantController.getAllAssistants);
router.post('/delete', authMiddleware, assistantController.deleteAssistant);
router.post('/edit', authMiddleware, assistantController.editAssistant);
router.post('/chat', assistantController.chatWithAssistant);
router.get('/:assistantId', assistantController.getAssistant)

router.get('/session/:conversationId', assistantController.getSession);

router.post('/', authMiddleware, async (req, res) => {
  try {
    const assistantData = {
      ...req.body,
      account: req.user.account // Asegurarnos de que tenemos el account ID
    };

    const assistant = await assistantService.createAssistant(assistantData);
    res.status(201).json(assistant);
  } catch (error) {
    console.error('Error en la ruta de crear asistente:', error);
    res.status(500).json({ 
      message: 'Error al crear el asistente',
      error: error.message 
    });
  }
});

router.post('/:id/mercadolibre/answer', authMiddleware, assistantController.sendMercadoLibreAnswer);

router.get('/:id/mercadolibre/simulated-questions', authMiddleware, assistantController.getSimulatedQuestions);

router.get('/:id/mercadolibre/sample-product', authMiddleware, assistantController.getSampleProduct);

module.exports = router;