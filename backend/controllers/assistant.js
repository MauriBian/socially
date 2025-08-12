const assistantService = require('../service/assistant');

exports.createAssistant = async (req, res) => {
  try {
    const assistant = await assistantService.createAssistant(req.body, req.user);
    res.status(201).json(assistant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getKnowledgeBaseFiles = async (req, res) => {
  try {
    const files = await assistantService.getKnowledgeBaseFiles(req.params.id);
    res.status(200).json(files);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.deleteFile = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.deleteFile(req.params.fileId, req.params.knowledgeId);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.updateFileName = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.updatefileName(req.params.fileId, req.params.knowledgeId, req.body.name);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.editFileName = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.editFileName(req.params.fileId, req.params.knowledgeId, req.body.name);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.createKnowledgeBase = async (req, res) => {
  try {
    const urls = req.body.urls.split(',');
    const knowlodgeBase = await assistantService.createKnowledgeBase({
      urls,
      name: req.body.name,
      files: req.files,
      user: req.user,
    });
    
    res.status(201).json(knowlodgeBase);
  } catch (error) {
    console.log(error)
    res.status(400).json({ message: error.message });
  }
}

exports.uploadFiles = async (req, res) => {
  try {
    const urls = req.body.urls.split(',');
    const updatedFiles = await assistantService.uploadFiles({
      urls: urls,
      name: req.body.name,
      files: req.files,
      user: req.user,
      knowledgeBaseId: req.params.id,
    });
    res.status(200).json(updatedFiles);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.editKnowledgeBaseName = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.editKnowledgeBaseName(req.body, req.user);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.chatWithAssistant = async (req, res) => {
  try {
    await assistantService.chatWithAssistant(req.body, res);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.editAssistant = async (req, res) => {
  try {
    const assistant = await assistantService.editAssistant(req.body, req.user);
    res.status(200).json(assistant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getKnowledgeBase = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.getKnowledgeBase(req.user);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.deleteKnowledgeBase = async (req, res) => {
  try {
    const knowledgeBase = await assistantService.deleteKnowledgeBase(req.user, req.params.id);
    res.status(200).json(knowledgeBase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getAllAssistants = async (req, res) => {
  try {
    const assistants = await assistantService.getAllAssistants(req.user);
    res.status(200).json(assistants);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.deleteAssistant = async (req, res) => {
  try {
    const assistant = await assistantService.deleteAssistant(req.user, req.body);
    res.status(200).json(assistant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getSession = async (req, res) => {
  try {
    const session = await assistantService.getSession(req.params.conversationId);
    res.status(200).json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getAssistant = async (req, res) => {
  try {
    const assistant = await assistantService.getAssistant(req.params.assistantId);
    res.status(200).json(assistant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.sendMercadoLibreAnswer = async (req, res) => {
  try {
    const { 
      question, 
      username, 
      isSimulated = false, 
      productContext = null,
      conversationId = null
    } = req.body;
    
    const assistantId = req.params.id;
    
    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere una pregunta'
      });
    }

    await assistantService.sendMercadoLibreAnswer(
      req.user, 
      assistantId, 
      question,
      res,
      username,
      isSimulated,
      productContext,
      conversationId
    );
  } catch (error) {
    if (!res.headersSent) {
      console.error('Error en controlador sendMercadoLibreAnswer:', error);
      res.status(500).json({
        success: false,
        message: 'Error al generar la respuesta para MercadoLibre',
        error: error.message
      });
    }
  }
};

exports.getSimulatedQuestions = async (req, res) => {
  try {
    const assistantId = req.params.id;
    const { conversationId } = req.query;
    const questions = await assistantService.getSimulatedQuestions(assistantId, conversationId);
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSampleProduct = async (req, res) => {
  try {
    const assistantId = req.params.id;
    const assistant = await assistantService.getAssistant(assistantId);
    
    if (!assistant) {
      return res.status(404).json({ 
        error: 'Asistente no encontrado' 
      });
    }

    const sampleProduct = await assistantService.generateSampleProduct(assistant);
    res.json(sampleProduct);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error al generar producto de ejemplo',
      details: error.message 
    });
  }
};