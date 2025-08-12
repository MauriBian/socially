const axios = require('axios');
const config = require('../config');
const channelService = require('./channel');
const openai = require('./openai');
const plansService = require('./plans');
const OpenAIClientSingleton = require('../client/openai')
const openaiRequest = OpenAIClientSingleton.getInstance();
const { autoCompleteProductData } = require('../prompts/autoCompleteProduct');
const Assistant = require('../models/assistant');
const Account = require('../models/account');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');

class MercadoLibreService {
  async getCategories(user) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get('https://api.mercadolibre.com/sites/MLA/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching ML categories:', error);
      throw new Error('Error al obtener categorías de MercadoLibre');
    }
  }

  async getCategoryAttributes(user, categoryId) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get(`https://api.mercadolibre.com/categories/${categoryId}/attributes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching category attributes:', error);
      throw new Error('Error al obtener atributos de la categoría');
    }
  }


  async publishProduct(user, product) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;

      // Subir imágenes a MercadoLibre
      const uploadedPictures = [];
      try {
        // Esperar a que todas las imágenes se suban antes de continuar
        const uploadPromises = product.pictures.map(picture => 
          this.uploadImage(user, picture.source)
        );
        
        const uploadedImages = await Promise.all(uploadPromises);
        
        uploadedImages.forEach(uploadedImage => {
          uploadedPictures.push({
            source: uploadedImage.url
          });
        });
      } catch (error) {
        console.error('Error al subir las imágenes:', error);
        throw new Error('Error al procesar las imágenes del producto');
      }

      // Obtener los atributos de la categoría para usar sus nombres
      let categoryAttributes = [];
      try {
        categoryAttributes = await this.getCategoryAttributes(user, product.category_id);
        console.log(`Atributos disponibles para categoría ${product.category_id}: ${categoryAttributes.length}`);
      } catch (error) {
        console.warn(`Error al obtener atributos de categoría ${product.category_id}:`, error.message);
      }

      // Crear un mapa para acceder rápidamente a las definiciones de atributos
      const attributeDefinitions = {};
      categoryAttributes.forEach(attr => {
        attributeDefinitions[attr.id] = {
          name: attr.name,
          values: attr.values || [],
          tags: attr.tags || {}
        };
      });

      // Buscar los atributos de variaciones para obtener SIZE_GRID_ID si es necesario
      let sizeGridId = null;
      if (!product.attributes || !product.attributes.some(attr => attr.id === 'SIZE_GRID_ID')) {
        try {
          const variationsResponse = await axios.get(
            `https://api.mercadolibre.com/categories/${product.category_id}/variations`,
            { headers: { 'Authorization': `Bearer ${token}` } }
          );
          
          if (variationsResponse.data && variationsResponse.data.size_grid) {
            // Buscar grilla de tallas disponible para esta categoría
            const sizeGrids = variationsResponse.data.size_grid;
            if (sizeGrids && sizeGrids.length > 0) {
              sizeGridId = sizeGrids[0].id; // Tomamos la primera grilla disponible
              console.log(`SIZE_GRID_ID encontrado: ${sizeGridId}`);
            }
          }
        } catch (error) {
          console.warn('Error al obtener información de variaciones:', error.message);
        }
      }

      // Procesar atributos según el formato correcto
      let processedAttributes = [];
      
      if (product.attributes) {
        // Normalizar el formato de los atributos
        processedAttributes = product.attributes.map(attr => {
          // Crear objeto base con la estructura correcta
          const normalizedAttr = {
            id: attr.id,
            name: attr.name || attributeDefinitions[attr.id]?.name || attr.id,
            value_id: attr.value_id || null,
            value_name: attr.value_name || null
          };
          
          // Corregir caso donde value_id está en value_name por error
          if (!attr.value_id && attr.value_name && /^\d+$/.test(attr.value_name)) {
            normalizedAttr.value_id = attr.value_name;
            
            // Intentar obtener el nombre real del valor
            if (attributeDefinitions[attr.id] && attributeDefinitions[attr.id].values) {
              const valueObj = attributeDefinitions[attr.id].values.find(v => v.id === attr.value_name);
              if (valueObj) {
                normalizedAttr.value_name = valueObj.name;
              } else {
                // Si no podemos encontrar el nombre, usamos el mismo ID como nombre temporal
                normalizedAttr.value_name = attr.value_name;
              }
            }
          }
          
          // Corregir caso de value_id con formato null:XXXXX
          if (normalizedAttr.value_id && typeof normalizedAttr.value_id === 'string' && normalizedAttr.value_id.includes('null:')) {
            const numericValue = normalizedAttr.value_id.split(':')[1];
            normalizedAttr.value_id = numericValue;
          }
          
          return normalizedAttr;
        });
      }
      
      // Agregar SIZE_GRID_ID si lo encontramos y no existe
      if (sizeGridId && !processedAttributes.some(attr => attr.id === 'SIZE_GRID_ID')) {
        processedAttributes.push({
          id: 'SIZE_GRID_ID',
          name: 'ID de la guía de talles',
          value_id: sizeGridId,
          value_name: sizeGridId.toString()
        });
      }
      
      // Obtener los atributos requeridos para la categoría
      let requiredAttrs = [];
      try {
        requiredAttrs = await this.getRequiredAttributes(user, product.category_id);
        const requiredIds = requiredAttrs
          .filter(attr => attr.required)
          .map(attr => attr.id);
        
        // Verificar si falta algún atributo requerido
        const missingRequired = requiredIds.filter(id => 
          !processedAttributes.some(attr => attr.id === id)
        );
        
        if (missingRequired.length > 0) {
          console.warn(`Faltan atributos requeridos: ${missingRequired.join(', ')}`);
          
          // Buscar valores recomendados para atributos faltantes
          await Promise.all(missingRequired.map(async (attrId) => {
            // Si falta el GTIN, que es un caso especial
            if (attrId === 'GTIN') {
              // Buscar posibles valores para GTIN
              try {
                const gtinAttr = categoryAttributes.find(attr => attr.id === 'GTIN');
                if (gtinAttr) {
                  if (gtinAttr.value_type === 'string' || gtinAttr.value_type === 'number') {
                    // Para GTIN necesitamos un valor numérico válido, generamos uno genérico
                    // basado en el título del producto
                    let gtin = '0000000000000'; // GTIN-13 por defecto
                    
                    // Si tenemos un título, generamos un hash numérico simple basado en él
                    if (product.title) {
                      const hash = [...product.title].reduce((acc, char) => {
                        return (acc + char.charCodeAt(0)) % 10000000000000;
                      }, 0);
                      
                      gtin = String(hash).padStart(13, '0');
                    }
                    
                    processedAttributes.push({
                      id: 'GTIN',
                      name: gtinAttr.name,
                      value_id: null,
                      value_name: gtin
                    });
                    
                    console.log(`Añadido GTIN generado: ${gtin}`);
                  } else {
                    // Si hay valores permitidos, usamos el primero
                    if (gtinAttr.values && gtinAttr.values.length > 0) {
                      const firstValue = gtinAttr.values[0];
                      processedAttributes.push({
                        id: 'GTIN',
                        name: gtinAttr.name,
                        value_id: firstValue.id,
                        value_name: firstValue.name
                      });
                      
                      console.log(`Añadido GTIN con valor predefinido: ${firstValue.name}`);
                    } else {
                      // Último recurso: GTIN genérico
                      processedAttributes.push({
                        id: 'GTIN',
                        name: 'GTIN',
                        value_id: null,
                        value_name: '0000000000000'
                      });
                    }
                  }
                }
              } catch (error) {
                console.warn('Error al procesar GTIN:', error.message);
              }
            } else {
              // Para otros atributos requeridos faltantes
              const attrDef = attributeDefinitions[attrId];
              if (attrDef && attrDef.values && attrDef.values.length > 0) {
                // Usar el primer valor disponible
                const firstValue = attrDef.values[0];
                processedAttributes.push({
                  id: attrId,
                  name: attrDef.name,
                  value_id: firstValue.id,
                  value_name: firstValue.name
                });
                
                console.log(`Añadido atributo requerido ${attrId} con valor: ${firstValue.name}`);
              }
            }
          }));
        }
      } catch (error) {
        console.warn('Error al verificar atributos requeridos:', error);
      }

      // Depuración: Mostrar los atributos procesados
      console.log('Atributos procesados:', JSON.stringify(processedAttributes, null, 2));

      // Preparar datos para la publicación
      const mlProduct = {
        title: product.title,
        category_id: product.category_id,
        price: product.price,
        currency_id: product.currency_id,
        available_quantity: product.available_quantity,
        buying_mode: product.buying_mode,
        condition: product.condition,
        sale_terms: product.sale_terms,
        listing_type_id: product.listing_type_id,
        description: product.description,
        attributes: processedAttributes,
        pictures: uploadedPictures,
        shipping: {
          free_shipping: product.shipping.free_shipping,
          local_pick_up: product.shipping.local_pick_up,
          mode: "not_specified"
        }
      };

      console.log('Producto final para publicar:', JSON.stringify(mlProduct, null, 2));

      // Publicar en ML
      const response = await axios.post('https://api.mercadolibre.com/items', mlProduct, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      const errorDetail = error.response?.data;
      console.error('Error publishing product:', errorDetail || error);
      
      // Si hay errores de validación específicos, intentar dar un mensaje más útil
      if (errorDetail && errorDetail.cause && Array.isArray(errorDetail.cause)) {
        const errorMessages = errorDetail.cause.map(c => c.message).join('\n');
        throw new Error(`Error al publicar el producto: ${errorMessages}`);
      } else {
        throw new Error('Error al publicar el producto: ' + (errorDetail?.message || error.message));
      }
    }
  }

  async predictCategory(product) {
    try {
      const response = await axios.get('https://api.mercadolibre.com/sites/MLA/domain_discovery/search', {
        params: {
          q: product.title
        }
      });

      return response.data[0]?.category_id;
    } catch (error) {
      console.error('Error predicting category:', error);
      return null;
    }
  }

  async suggestAttributes(product) {
    try {
      const response = await axios.get(`https://api.mercadolibre.com/sites/MLA/search`, {
        params: {
          q: product.title,
          limit: 1
        }
      });

      const similarProduct = response.data.results[0];
      return similarProduct?.attributes || [];
    } catch (error) {
      console.error('Error suggesting attributes:', error);
      return [];
    }
  }

  async getListingTypes(user) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get('https://api.mercadolibre.com/sites/MLA/listing_types', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching listing types:', error);
      throw new Error('Error al obtener tipos de publicación');
    }
  }

  async getCurrencies(user) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get('https://api.mercadolibre.com/currencies', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching currencies:', error);
      throw new Error('Error al obtener monedas disponibles');
    }
  }

  async getShippingMethods(user) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get('https://api.mercadolibre.com/users/${channel.credentials.userId}/shipping_preferences', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching shipping methods:', error);
      throw new Error('Error al obtener métodos de envío');
    }
  }

  async validateProduct(user, product) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;

      const validation = await axios.post('https://api.mercadolibre.com/items/validate', product, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return validation.data;
    } catch (error) {
      console.error('Error validating product:', error);
      throw new Error('Error al validar el producto');
    }
  }

  async getCategoryPrediction(title) {
    try {
      const response = await axios.get('https://api.mercadolibre.com/sites/MLA/domain_discovery/search', {
        params: { q: title }
      });

      if (response.data && response.data.length > 0) {
        return {
          categoryId: response.data[0].category_id,
          categoryName: response.data[0].category_name,
          domainId: response.data[0].domain_id,
          domainName: response.data[0].domain_name
        };
      }
      return null;
    } catch (error) {
      console.error('Error predicting category:', error);
      return null;
    }
  }

  async getRequiredAttributes(user, categoryId) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get(`https://api.mercadolibre.com/categories/${categoryId}/attributes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // Filtrar atributos requeridos y recomendados, excluyendo los ocultos
      return response.data.filter(attr => {
        // Verificar si el atributo tiene tags y no está oculto
        const hasTags = attr.tags && typeof attr.tags === 'object';
        const isHidden = attr.tags?.hidden === true;
        const isRequired = attr.tags?.required === true;
        const isRecommended = attr.tags?.recommended === true;
        
        return !isHidden && hasTags && (isRequired || isRecommended);
      }).map(attr => ({
        id: attr.id,
        name: attr.name,
        value_type: attr.value_type,
        values: attr.values || [],
        required: attr.tags?.required === true,
        tooltip: attr.tooltip || '',
        max_length: attr.value_max_length,
        attribute_group_id: attr.attribute_group_id,
        attribute_group_name: attr.attribute_group_name
      }));

    } catch (error) {
      console.error('Error fetching required attributes:', error);
      throw new Error('Error al obtener atributos requeridos');
    }
  }

  async getItemVariations(user, categoryId) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get(`https://api.mercadolibre.com/categories/${categoryId}/variations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching variations:', error);
      throw new Error('Error al obtener variaciones posibles');
    }
  }

  async getUserInfo(user) {
    try {
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      const response = await axios.get(`https://api.mercadolibre.com/users/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching user info:', error);
      throw new Error('Error al obtener información del usuario');
    }
  }

  async getCurrencyForSite(siteId) {
    try {
      const response = await axios.get(`https://api.mercadolibre.com/sites/${siteId}`);
      return {
        currency_id: response.data.default_currency_id,
        currency_symbol: this.getCurrencySymbol(response.data.default_currency_id)
      };
    } catch (error) {
      console.error('Error fetching site currency:', error);
      return { currency_id: 'ARS', currency_symbol: '$' }; // Default fallback
    }
  }

  getCurrencySymbol(currencyId) {
    const currencies = {
      'ARS': '$',
      'USD': 'US$',
      'BRL': 'R$',
      'MXN': '$',
      'CLP': '$',
      'COP': '$',
      'PEN': 'S/',
      'UYU': '$U'
    };
    return currencies[currencyId] || '$';
  }

  async autoCompleteProductData(user, productInfo) {
    try {
      const account = await Account.findOne({ email: user.email });
      const channel = await channelService.getMercadoLibreConfig(account);
      const assistantConfig = channel.config.selectedAssistant;
      const assistant = await Assistant.findOne({ id: assistantConfig });

      // Enriquecer la información con datos del asistente y el canal
      let enrichedInfo = { 
        ...productInfo,
        // Información del asistente
        name: assistant.name,
        brand: assistant.brand,
        tone: assistant.tone,
        description: assistant.description,
        color: assistant.color,

        // Configuración del canal
        config: channel.config,
        generalSettings: channel.config.generalSettings,
        
        // Evitar exponer información sensible
        credentials: undefined
      };

      if (productInfo.category) {
        try {
          const requiredAttributes = await this.getRequiredAttributes(user, productInfo.category);
          enrichedInfo.availableAttributes = requiredAttributes;
        } catch (error) {
          console.error('Error al obtener atributos de categoría:', error);
        }
      }

      const prompt = autoCompleteProductData(enrichedInfo);

      const response = await openaiRequest.chat.completions.create({
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      });

      return JSON.parse(response.choices[0].message.content);

    } catch (error) {
      console.error('Error en mercadolibreService.autoCompleteProductData:', error);
      throw error;
    }
  }

  async searchImages(query) {
    try {

      const apiKey = config.pixabay.apiKey;
      const response = await axios.get('https://pixabay.com/api/', {
        params: {
          key: apiKey,
          q: encodeURIComponent(query),
          image_type: 'photo',
          per_page: 40
        }
      });
      
      return response.data.hits.map(item => ({
        url: item.largeImageURL,
        title: item.tags,
        thumbnail: item.previewURL,
        source: 'Pixabay',
        width: item.imageWidth,
        height: item.imageHeight
      }));
    } catch (error) {
      console.error('Error al buscar imágenes:', error);
      throw error;
    }
  }

  async uploadImage(user, imageData) {
    try {
      // Si es una URL de imagen, no hacer nada especial
      if (imageData.startsWith('http')) {
        return { url: imageData };
      }
      
      // Si es una data:URL, convertirla a un archivo temporal
      let tempFilePath = null;
      
      if (imageData.startsWith('data:')) {
        // Extraer la parte de base64
        const matches = imageData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        
        if (!matches || matches.length !== 3) {
          throw new Error('Formato de imagen inválido');
        }
        
        const base64Data = matches[2];
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Crear un archivo temporal
        const tempDir = os.tmpdir();
        const filename = `ml-upload-${uuidv4()}.jpg`;
        tempFilePath = path.join(tempDir, filename);
        
        // Escribir el buffer al archivo
        fs.writeFileSync(tempFilePath, buffer);
      } else {
        throw new Error('Formato de imagen no soportado');
      }
      
      // Configurar la solicitud a MercadoLibre
      const channel = await channelService.getMercadoLibreConfig(user);
      const token = channel.credentials.accessToken;
      
      // Crear un FormData y anexar el archivo
      const form = new FormData();
      form.append('file', fs.createReadStream(tempFilePath));
      
      // Realizar la solicitud a MercadoLibre
      const response = await axios.post(
        'https://api.mercadolibre.com/pictures',
        form,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            ...form.getHeaders()
          }
        }
      );
      
      // Eliminar el archivo temporal si existe
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
      
      // Devolver la URL de la imagen
      return { url: response.data.variations[0].url };
    } catch (error) {
      console.error('Error al subir imagen a MercadoLibre:', error);
      
      // Asegurarse de limpiar archivos temporales en caso de error
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        try {
          fs.unlinkSync(tempFilePath);
        } catch (e) {
          console.error('Error al eliminar archivo temporal:', e);
        }
      }
      
      throw new Error('Error al procesar imagen: ' + error.message);
    }
  }
}

module.exports = new MercadoLibreService(); 