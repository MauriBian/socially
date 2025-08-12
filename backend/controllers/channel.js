const channelService = require('../service/channel');
const Account = require('../models/account');

exports.getMercadoLibreConfig = async (req, res) => {
  try {
    // Obtener el accountId del usuario autenticado
    const user = req.user;

    const config = await channelService.getMercadoLibreConfig(user);
    
    res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error en controlador getMercadoLibreConfig:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la configuración',
      error: error.message
    });
  }
};

exports.updateMercadoLibreConfig = async (req, res) => {
  try {
    const user = req.user;
    const config = req.body;

    const updatedConfig = await channelService.updateMercadoLibreConfig(user, config);
    
    res.status(200).json({
      success: true,
      data: updatedConfig
    });
  } catch (error) {
    console.error('Error en controlador updateMercadoLibreConfig:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la configuración',
      error: error.message
    });
  }
};

exports.setMercadoLibreAssistant = async (req, res) => {
  try {
    const { assistantId } = req.body;
    
    if (!assistantId) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere el ID del asistente'
      });
    }

    const result = await channelService.setMercadoLibreAssistant(req.user, assistantId);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error en controlador setMercadoLibreAssistant:', error);
    res.status(500).json({
      success: false,
      message: 'Error al configurar el asistente',
      error: error.message
    });
  }
};

exports.toggleMercadoLibreChannel = async (req, res) => {
  try {
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Se requiere el estado del canal (isActive)'
      });
    }

    const result = await channelService.toggleMercadoLibreChannel(req.user, isActive);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error en controlador toggleMercadoLibreChannel:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el estado del canal',
      error: error.message
    });
  }
};

exports.sendAnswerToML = async (req, res) => {
  try {
    const { question, assistantId } = req.body;
    
    if (!question || !assistantId) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere la pregunta y el ID del asistente'
      });
    }

    const result = await channelService.sendAnswerToML(req.user, question, assistantId);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error en controlador sendAnswerToML:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar la respuesta',
      error: error.message
    });
  }
};

exports.handleMercadoLibreCallback = async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'No se recibió código de autorización'
      });
    }

    await channelService.saveMercadoLibreCode(req.user, code);

    res.status(200).json({
      success: true,
      message: 'Código de autorización guardado exitosamente'
    });


  } catch (error) {
    console.error('Error en callback de MercadoLibre:', error);
    res.status(500).json({
      success: false,
      message: 'Error procesando la autorización',
      error: error.message
    });
  }
};

exports.exchangeCodeForToken = async (req, res) => {
  try {
    const user = req.user;

    const result = await channelService.exchangeMercadoLibreCode(user);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error al intercambiar código por token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener token',
      error: error.message
    });
  }
};

exports.getToken = async (req, res) => {
  try {
    const user = req.user;
    const token = await channelService.getMercadoLibreToken(user);
    
    res.status(200).json({
      success: true,
      data: token
    });
  } catch (error) {
    console.error('Error al obtener token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener token',
      error: error.message
    });
  }
}; 