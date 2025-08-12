const mercadolibreService = require('../service/mercadolibre');
const channelService = require('../service/channel');
const assistantService = require('../service/assistant');
const openaiService = require('../service/openai');

exports.getCategories = async (req, res) => {
  try {
    const categories = await mercadolibreService.getCategories(req.user);
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.getCategoryAttributes = async (req, res) => {
  try {
    const attributes = await mercadolibreService.getCategoryAttributes(req.user, req.params.categoryId);
    res.json({
      success: true,
      data: attributes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.generateDescription = async (req, res) => {
  try {
    const channel = await channelService.getMercadoLibreConfig(req.user);
    const assistant = await assistantService.getAssistant(channel.config.selectedAssistant);
    
    const description = await mercadolibreService.generateDescription(
      req.body,
      assistant
    );

    res.json({
      success: true,
      data: { description }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


exports.publishProduct = async (req, res) => {
  try {
    const user = req.user;
    const productData = req.body;
    
    // Si hay imágenes, procesarlas primero
    if (productData.images && productData.images.length > 0) {
      // Para cada imagen, verificar si es una URL o un data:URL
      const processedImages = [];
      
      for (const imageUrl of productData.images) {
        // Si es data:URL, subirla directamente a MercadoLibre
        if (imageUrl.startsWith('data:')) {
          const uploadedImage = await mercadolibreService.uploadImage(user, imageUrl);
          processedImages.push(uploadedImage.url);
        } else {
          // Si es una URL externa, pasarla directamente
          processedImages.push(imageUrl);
        }
      }
      
      // Reemplazar las imágenes originales con las procesadas
      productData.images = processedImages;
    }
    
    // Continuar con la publicación
    const publishedProduct = await mercadolibreService.publishProduct(user, productData);
    
    res.json({
      success: true,
      data: publishedProduct
    });
  } catch (error) {
    console.error('Error al publicar producto:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error al publicar producto'
    });
  }
};

exports.getListingTypes = async (req, res) => {
  try {
    const types = await mercadolibreService.getListingTypes(req.user);
    res.json({ success: true, data: types });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCurrencies = async (req, res) => {
  try {
    const currencies = await mercadolibreService.getCurrencies(req.user);
    res.json({ success: true, data: currencies });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getShippingMethods = async (req, res) => {
  try {
    const methods = await mercadolibreService.getShippingMethods(req.user);
    res.json({ success: true, data: methods });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.validateProduct = async (req, res) => {
  try {
    const validation = await mercadolibreService.validateProduct(req.user, req.body);
    res.json({ success: true, data: validation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.predictCategory = async (req, res) => {
  try {
    const prediction = await mercadolibreService.getCategoryPrediction(req.query.title);
    res.json({ success: true, data: prediction });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getRequiredAttributes = async (req, res) => {
  try {
    const attributes = await mercadolibreService.getRequiredAttributes(req.user, req.params.categoryId);
    res.json({ success: true, data: attributes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getItemVariations = async (req, res) => {
  try {
    const variations = await mercadolibreService.getItemVariations(req.user, req.params.categoryId);
    res.json({ success: true, data: variations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getUserCurrency = async (req, res) => {
  try {
    const userInfo = await mercadolibreService.getUserInfo(req.user);
    const currency = await mercadolibreService.getCurrencyForSite(userInfo.site_id);
    
    res.json({
      success: true,
      data: currency
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.autoCompleteProduct = async (req, res) => {
  try {
    const { title, attributes, description, category } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere el título del producto para autocompletar'
      });
    }
    
    // Llamar al servicio de MercadoLibre en lugar de OpenAI directamente
    const completedData = await mercadolibreService.autoCompleteProductData(
      req.user,
      {
        title,
        attributes,
        description,
        category
      }
    );
    
    return res.status(200).json({
      success: true,
      completedData
    });
  } catch (error) {
    console.error('Error al autocompletar datos del producto:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al procesar la solicitud de autocompletado',
      error: error.message
    });
  }
};

exports.searchImages = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere un término de búsqueda'
      });
    }
    
    const images = await mercadolibreService.searchImages(query);
    
    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Error en búsqueda de imágenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar imágenes',
      error: error.message
    });
  }
};

exports.uploadImage = async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionó ninguna imagen'
      });
    }
    
    const uploadedImage = await mercadolibreService.uploadImage(req.user, image);
    
    res.json({
      success: true,
      imageUrl: uploadedImage.url
    });
  } catch (error) {
    console.error('Error al subir imagen:', error);
    res.status(500).json({
      success: false,
      message: 'Error al subir imagen',
      error: error.message
    });
  }
};

// Controlador para generar imágenes con IA
exports.generateImagesWithAI = async (req, res) => {
  try {
    const { prompt, productInfo, useWhiteBackground } = req.body;
    
    // Construir un prompt enriquecido con la información del producto
    let enhancedPrompt = prompt;
    
    if (productInfo?.title) {
      enhancedPrompt += `. Producto: ${productInfo.title}`;
    }
    
    if (productInfo?.brand) {
      enhancedPrompt += `. Marca: ${productInfo.brand}`;
    }
    
    if (productInfo?.color) {
      enhancedPrompt += `. Color: ${productInfo.color}`;
    }
    
    // Agregar instrucción de fondo blanco si se solicita
    if (useWhiteBackground) {
      // Hacer énfasis en el fondo blanco para MercadoLibre
      enhancedPrompt = `${enhancedPrompt}. EXTREMADAMENTE IMPORTANTE: La imagen debe tener un fondo ABSOLUTAMENTE BLANCO PURO (RGB 255,255,255), SIN SOMBRAS, SIN GRADIENTES, SIN TEXTURAS, ni ningún elemento visual en el fondo. El producto debe verse como si estuviera perfectamente recortado y colocado sobre un lienzo digital completamente blanco, cumpliendo estrictamente con los requisitos de MercadoLibre para imágenes de producto. El fondo debe ser 100% blanco puro en toda la imagen.`;
    }

    const images = await openaiService.generateImages(enhancedPrompt);
    
    // Responder con el formato estándar
    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Error generando imágenes con IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al generar imágenes con IA',
      details: error.message
    });
  }
}; 