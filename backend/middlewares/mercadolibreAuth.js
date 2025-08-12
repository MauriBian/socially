const channelService = require('../service/channel');

const mercadolibreAuth = async (req, res, next) => {
  try {
    const user = req.user;
    const channel = await channelService.getMercadoLibreConfig(user);

    if (!channel || !channel.credentials) {
      return res.status(401).json({ 
        success: false, 
        message: 'No hay credenciales de MercadoLibre configuradas' 
      });
    }

    // Verificar si el token está por expirar (menos de 1 hora de validez)
    const expiresAt = new Date(channel.credentials.tokenExpiresAt);
    const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);

    if (expiresAt < oneHourFromNow) {
      // Renovar token
      console.log('Renovando token');
      await channelService.refreshMercadoLibreToken(user);
    }

    next();
  } catch (error) {
    console.error('Error en middleware de MercadoLibre:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al verificar autenticación de MercadoLibre' 
    });
  }
};

module.exports = mercadolibreAuth; 