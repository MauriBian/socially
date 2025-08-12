const Channel = require('../models/channels');
const Assistant = require('../models/assistant');
const Account = require('../models/account');
const axios = require('axios');
const config = require('../config');

exports.updateMercadoLibreConfig = async (user, config) => {
  try {
    const account = await Account.findOne({ email: user.email });

    // Verificar que el canal existe
    const channel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    });

    if (!channel) {
      throw new Error('No se encontró el canal de MercadoLibre');
    }

    // Verificar que el asistente existe si se está seleccionando uno
    if (config.selectedBot) {
      const assistantExists = await Assistant.findOne({ id: config.selectedBot });
      if (!assistantExists) {
        throw new Error('El asistente seleccionado no existe');
      }
    }

    // Actualizar la configuración
    channel.config = {
      selectedAssistant: config.selectedBot || null,
      automaticResponses: {
        keywordResponses: config.keywordResponses || [],
        sensitiveResponses: {
          warranty: config.sensitiveResponses.warranty || '',
          returns: config.sensitiveResponses.returns || '',
          shipping: config.sensitiveResponses.shipping || ''
        }
      },
      generalSettings: {
        showPrices: config.showPrices || false,
        checkStock: config.checkStock || true,
        blockCompetitive: config.blockCompetitive || true
      }
    };

    await channel.save();
    return channel;
  } catch (error) {
    console.error('Error en servicio updateMercadoLibreConfig:', error);
    throw error;
  }
};

exports.getMercadoLibreConfig = async (user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    // Buscar el canal y poblar el asistente seleccionado
    const channel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    }).populate('config.selectedAssistant');

    if (!channel) {
      throw new Error('No se encontró el canal de MercadoLibre');
    }

    // Transformar la respuesta para el frontend
    return channel;
  } catch (error) {
    console.error('Error en servicio getMercadoLibreConfig:', error);
    throw error;
  }
};

exports.setMercadoLibreAssistant = async (user, assistantId) => {
  try {
    const account = await Account.findOne({ email: user.email });
    
    // Verificar que el canal existe
    const channel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    });

    if (!channel) {
      throw new Error('No se encontró el canal de MercadoLibre');
    }

    // Verificar que el asistente existe usando el campo 'id' en lugar de '_id'
    const assistantExists = await Assistant.findOne({ id: assistantId });
    if (!assistantExists) {
      throw new Error('El asistente seleccionado no existe');
    }

    // Actualizar solo el asistente seleccionado
    channel.config.selectedAssistant = assistantId;
    await channel.save();

    return {
      success: true,
      selectedBot: assistantId
    };
  } catch (error) {
    console.error('Error en servicio setMercadoLibreAssistant:', error);
    throw error;
  }
};

exports.toggleMercadoLibreChannel = async (user, isActive) => {
  try {
    const account = await Account.findOne({ email: user.email });
    
    const channel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    });

    if (!channel) {
      throw new Error('No se encontró el canal de MercadoLibre');
    }

    // Verificar que tenga un asistente configurado antes de activar
    if (isActive && !channel.config.selectedAssistant) {
      throw new Error('Debes seleccionar un asistente antes de activar el canal');
    }

    // Actualizar estado del canal
    channel.isActive = isActive;
    await channel.save();

    // Devolver el canal con el asistente poblado
    const updatedChannel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    }).populate('config.selectedAssistant');

    return updatedChannel;
  } catch (error) {
    console.error('Error en servicio toggleMercadoLibreChannel:', error);
    throw error;
  }
};

exports.sendAnswerToML = async (user, question, assistantId) => {
  try {
    const account = await Account.findOne({ email: user.email });
    
    const channel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    });

    if (!channel) {
      throw new Error('No se encontró el canal de MercadoLibre');
    }

    if (!channel.isActive) {
      throw new Error('El canal debe estar activo para responder preguntas');
    }

    const assistant = await Assistant.findOne({ id: assistantId });
    if (!assistant) {
      throw new Error('No se encontró el asistente');
    }

    // Aquí iría la lógica para generar la respuesta usando el asistente
    const answer = {
      question: question,
      answer: '¡Hola! Estoy aquí para ayudarte en lo que necesites. ¿En qué puedo ayudarte hoy?',
      timestamp: new Date()
    }

    return answer;
  } catch (error) {
    console.error('Error en servicio sendAnswerToML:', error);
    throw error;
  }
};

exports.saveMercadoLibreCode = async (user, code) => {
  try {
    // Buscar o crear un canal de MercadoLibre para este usuario
    const account = await Account.findOne({ email: user.email });
    let channel = await Channel.findOne({
      account: account._id,
      platform: 'mercadolibre'
    });

    if (!channel) {
      channel = new Channel({
        account: account._id,
        platform: 'mercadolibre',
        config: {},
        credentials: {}
      });
    }

    // Guardar el código de autorización en credentials
    channel.credentials = {
      ...channel.credentials,
      authorizationCode: code,
      codeTimestamp: new Date()
    };
    
    await channel.save();
    return channel;

  } catch (error) {
    console.error('Error guardando código de MercadoLibre:', error);
    throw error;
  }
};

exports.exchangeMercadoLibreCode = async (user, code) => {
  try {
    // Primero buscamos la cuenta usando el email
    const account = await Account.findOne({ email: user.email });
    const channelConfig = await Channel.findOne({
      account: account._id,
      platform: 'mercadolibre'
    });
    const code = channelConfig.credentials.authorizationCode;
    
    if (!account && !code) {
      throw new Error('Cuenta no encontrada');
    }

    const response = await axios.post('https://api.mercadolibre.com/oauth/token', {
      grant_type: 'authorization_code',
      client_id: config.mercadolibre.appId,
      client_secret: config.mercadolibre.secretKey,
      code: code,
      redirect_uri: config.mercadolibre.redirectUri
    }, {
      headers: {
        'accept': 'application/json',
        'content-type': 'application/x-www-form-urlencoded'
      }
    });

    const tokenData = response.data;
    const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000));

    // Actualizar o crear canal usando el ID de la cuenta
    const channel = await Channel.findOneAndUpdate(
      { 
        account: account._id, 
        platform: 'mercadolibre' 
      },
      {
        credentials: {
          code: code,
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          tokenExpiresAt: expiresAt,
          userId: tokenData.user_id
        }
      },
      { upsert: true, new: true }
    );

    return channel;
  } catch (error) {
    throw error;
  }
};

exports.refreshMercadoLibreToken = async (user) => {
  try {
    // Primero buscamos la cuenta usando el email
    const account = await Account.findOne({ email: user.email });
    
    if (!account) {
      throw new Error('Cuenta no encontrada');
    }

    const channel = await Channel.findOne({ 
      account: account._id, 
      platform: 'mercadolibre' 
    });
    
    if (!channel) {
      throw new Error('Canal de MercadoLibre no encontrado');
    }
    
    if (!channel?.credentials?.refreshToken) {
      throw new Error('No hay refresh token disponible');
    }

    console.log(`Renovando token para el usuario ${user.email}, canal ${channel._id}`);
    
    try {
      const response = await axios.post('https://api.mercadolibre.com/oauth/token', {
        grant_type: 'refresh_token',
        client_id: config.mercadolibre.appId,
        client_secret: config.mercadolibre.secretKey,
        refresh_token: channel.credentials.refreshToken
      }, {
        headers: {
          'accept': 'application/json',
          'content-type': 'application/x-www-form-urlencoded'
        }
      });

      const tokenData = response.data;
      const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000));

      // Actualizar credenciales
      channel.credentials = {
        ...channel.credentials, // Mantener otros datos como el código
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        tokenExpiresAt: expiresAt,
        userId: tokenData.user_id,
        lastRefresh: new Date()
      };

      await channel.save();
      console.log(`Token renovado exitosamente. Expira: ${expiresAt}`);
      return channel;
    } catch (apiError) {
      console.error('Error al llamar a la API de MercadoLibre para renovar token:', apiError.response?.data || apiError.message);
      
      // Si el refresh token también está inválido, podríamos necesitar reautorización
      if (apiError.response?.status === 400 && 
          (apiError.response?.data?.error === 'invalid_grant' || 
           apiError.response?.data?.message?.includes('invalid refresh token'))) {
        
        channel.credentials.tokenStatus = 'INVALID_REFRESH';
        await channel.save();
        throw new Error('El refresh token es inválido. Se requiere reautorización del usuario.');
      }
      
      throw apiError;
    }
  } catch (error) {
    console.error('Error al renovar token:', error);
    throw error;
  }
};

exports.getMercadoLibreToken = async (user) => {
  try {
    // Primero buscamos la cuenta usando el email
    const account = await Account.findOne({ email: user.email });
    
    if (!account) {
      throw new Error('Cuenta no encontrada');
    }

    // Ahora buscamos el canal usando el ID de la cuenta
    const channel = await Channel.findOne({ 
      account: account._id, 
      platform: 'mercadolibre' 
    });
    
    if (!channel?.credentials?.accessToken) {
      throw new Error('No hay token disponible');
    }

    // Verificar si el token está por expirar o ya expiró
    const now = new Date();
    const tokenExpiresAt = new Date(channel.credentials.tokenExpiresAt);
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutos en el futuro
    
    // Si el token expira en menos de 5 minutos, renovarlo
    if (tokenExpiresAt <= fiveMinutesFromNow) {
      console.log('Token de MercadoLibre está por expirar, refrescando...');
      try {
        const refreshedChannel = await exports.refreshMercadoLibreToken(user);
        return {
          accessToken: refreshedChannel.credentials.accessToken,
          expiresAt: refreshedChannel.credentials.tokenExpiresAt,
          refreshed: true
        };
      } catch (refreshError) {
        console.error('Error al renovar token automáticamente:', refreshError);
        // Si falla la renovación pero el token aún es válido, usarlo
        if (tokenExpiresAt > now) {
          console.log('Usando token existente aunque está por expirar');
          return {
            accessToken: channel.credentials.accessToken,
            expiresAt: channel.credentials.tokenExpiresAt,
            warning: 'Token por expirar, renovación fallida'
          };
        }
        throw new Error('Token expirado y no se pudo renovar');
      }
    }

    return {
      accessToken: channel.credentials.accessToken,
      expiresAt: channel.credentials.tokenExpiresAt
    };
  } catch (error) {
    console.error('Error al obtener token de MercadoLibre:', error);
    
    // Intentar renovar el token si hay algún error
    try {
      console.log('Intentando renovar token después de error...');
      const refreshedChannel = await exports.refreshMercadoLibreToken(user);
      return {
        accessToken: refreshedChannel.credentials.accessToken,
        expiresAt: refreshedChannel.credentials.tokenExpiresAt,
        refreshed: true
      };
    } catch (refreshError) {
      console.error('Fallo en renovación de emergencia del token:', refreshError);
      throw new Error(`Error con token de MercadoLibre: ${error.message}`);
    }
  }
}; 