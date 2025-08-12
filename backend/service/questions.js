const axios = require('axios');
const Channel = require('../models/channels');
const Account = require('../models/account');
const Question = require('../models/question'); // Necesitaremos crear este modelo
const Assistant = require('../models/assistant');
const channelService = require('./channel');
const assistantService = require('./assistant');
const OpenAIClientSingleton = require('../client/openai');
const openai = OpenAIClientSingleton.getInstance();

class QuestionService {
  async fetchNewQuestions(user) {
    try {
      // Obtener el canal y verificar token
      const channel = await channelService.getMercadoLibreConfig(user);
      if (!channel?.credentials?.accessToken) {
        throw new Error('No hay token disponible');
      }

      // Verificar si el token necesita renovación
      const expiresAt = new Date(channel.credentials.tokenExpiresAt);
      const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000);
      
      if (expiresAt < oneHourFromNow) {
        await channelService.refreshMercadoLibreToken(user);
      }

      // Obtener el seller_id de las credenciales
      const sellerId = channel.credentials.userId;
      
      // Hacer la llamada a la API de ML
      const response = await axios.get(
        `https://api.mercadolibre.com/questions/search`, {
          params: {
            seller_id: sellerId,
            api_version: 4,
            status: 'UNANSWERED', // Solo preguntas sin responder
            limit: 50 // Ajustar según necesidad
          },
          headers: {
            'Authorization': `Bearer ${channel.credentials.accessToken}`
          }
        }
      );

      // Procesar y guardar las preguntas nuevas
      const questions = response.data.questions;
      for (const question of questions) {
        await this.processQuestion(question, channel);
      }

      return {
        success: true,
        total: response.data.total,
        processed: questions.length
      };

    } catch (error) {
      console.error('Error fetching questions:', error);
      throw error;
    }
  }

  async processQuestion(questionData, channel) {
    try {
      // Verificar si la pregunta ya existe
      const existingQuestion = await Question.findOne({
        questionId: questionData.id
      });

      if (existingQuestion) {
        return;
      }

      // Obtener detalles del item, descripción y usuario
      const [itemDetails, itemDescription, userDetails] = await Promise.all([
        this.fetchItemDetails(questionData.item_id, channel.credentials.accessToken),
        this.fetchItemDescription(questionData.item_id, channel.credentials.accessToken),
        this.fetchUserDetails(questionData.from.id, channel.credentials.accessToken)
      ]);

      // Determinar si es un producto o servicio basado en la categoría
      const isService = itemDetails.category_id.startsWith('MLM1540'); // Categoría de servicios en ML

      // Crear nueva pregunta en la base de datos
      const newQuestion = new Question({
        channel: channel._id,
        questionId: questionData.id,
        itemId: questionData.item_id,
        text: questionData.text,
        status: questionData.status,
        dateCreated: questionData.date_created,
        fromUser: {
          id: questionData.from.id,
          nickname: userDetails.nickname,
        },
        item: {
          title: itemDetails.title,
          price: itemDetails.price,
          permalink: itemDetails.permalink,
          thumbnail: itemDetails.thumbnail,
          condition: itemDetails.condition,
          warranty: itemDetails.warranty,
          category_id: itemDetails.category_id,
          available_quantity: itemDetails.available_quantity,
          sold_quantity: itemDetails.sold_quantity,
          listing_type_id: itemDetails.listing_type_id,
          description: itemDescription,
          attributes: itemDetails.attributes,
          variations: itemDetails.variations,
          pictures: itemDetails.pictures?.map(pic => ({
            id: pic.id,
            url: pic.secure_url || pic.url,
            size: pic.size,
            max_size: pic.max_size
          })),
          isService: isService
        }
      });

      await newQuestion.save();

      // Si el canal tiene respuesta automática activada, generar respuesta
      if (channel.isActive && channel.config.selectedAssistant) {
        await this.generateAutomaticResponse(newQuestion, channel);
      }

    } catch (error) {
      console.error('Error processing question:', error);
      throw error;
    }
  }

  async generateAutomaticResponse(question, channel) {
    try {
      // Buscar producto relacionado antes de generar la respuesta
      const relatedProduct = await this.analyzeAndFindRelatedProduct(question, channel);

      console.log('Producto relacionado:', relatedProduct);
      
      // Obtener el asistente configurado
      const assistant = await Assistant.findOne({ 
        id: channel.config.selectedAssistant 
      });

      if (!assistant) {
        throw new Error('No se encontró el asistente configurado');
      }

      // Obtener la cuenta asociada al canal
      const account = await Account.findById(channel.account);
      if (!account) {
        throw new Error('No se encontró la cuenta asociada');
      }

      // Preparar el contexto del producto
      const productContext = {
        title: question.item.title,
        price: question.item.price,
        permalink: question.item.permalink,
        isService: question.item.isService,
        condition: question.item.condition === 'new' ? 'Nuevo' : 'Usado',
        warranty: question.item.warranty,
        stock: question.item.available_quantity,
        description: question.item.description,
        characteristics: question.item.attributes
          .filter(attr => attr.value_name !== null) // Filtrar atributos sin valor
          .map(attr => ({
            key: attr.name,
            value: attr.value_name
          })),
        variations: question.item.variations?.map(variation => ({
          price: variation.price,
          combinations: variation.attribute_combinations.map(comb => 
            `${comb.name}: ${comb.value_name}`
          ).join(', '),
          stock: variation.available_quantity
        })),
        shipping: 'not_specified', // Este valor vendría de la API de ML,
        installments: question.item.listing_type_id === 'gold_special' ? 12 : 6, // Ejemplo de lógica para cuotas
        relatedProduct: relatedProduct || null
      };

      // Crear un stream falso para capturar la respuesta
      let responseText = '';
      const fakeRes = {
        write: async (data) => {
          try {
            const parsed = JSON.parse(data.replace('data: ', ''));
            responseText = parsed.content;
            
            // Guardar la respuesta en la base de datos
            const updatedQuestion = await Question.findByIdAndUpdate(
              question._id,
              {
                $set: {
                  answer: {
                    text: responseText,
                    status: 'PENDING',
                    dateCreated: new Date()
                  },
                  processed: true
                }
              },
              { new: true }
            );

            // Enviar la respuesta a MercadoLibre
            if (responseText) {
              try {
                await this.sendAnswerToMercadoLibre(
                  updatedQuestion.questionId,
                  responseText,
                  channel.credentials.accessToken
                );

                // Actualizar el estado de la respuesta a ANSWERED
                await Question.findByIdAndUpdate(
                  question._id,
                  {
                    $set: {
                      'answer.status': 'ANSWERED',
                      status: 'ANSWERED'
                    }
                  }
                );
              } catch (error) {
                console.error('Error sending answer to MercadoLibre:', error);
                // No lanzamos el error para no interrumpir el proceso
              }
            }
          } catch (error) {
            console.error('Error parsing response:', error);
          }
        },
        setHeader: () => {},
        end: () => {}
      };

      // Obtener nombre del usuario para personalizar respuesta
      const userName = question.fromUser.nickname || 'Cliente';

      // Generar la respuesta usando el servicio existente
      await assistantService.sendMercadoLibreAnswer(
        { email: account.email },
        assistant.id,
        question.text,
        fakeRes,
        userName,
        false,
        productContext,
        `ml-${question.questionId}`
      );

    } catch (error) {
      console.error('Error generating automatic response:', error);
      throw error;
    }
  }

  async sendAnswerToMercadoLibre(questionId, answer, accessToken) {
    try {
      await axios.post(
        `https://api.mercadolibre.com/answers`,
        {
          question_id: questionId,
          text: answer
        },
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (error) {
      console.error('Error sending answer to MercadoLibre:', error);
      throw error;
    }
  }

  async fetchItemDetails(itemId, accessToken) {
    try {
      const response = await axios.get(
        `https://api.mercadolibre.com/items/${itemId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching item details:', error);
      throw error;
    }
  }

  async fetchItemDescription(itemId, accessToken) {
    try {
      const response = await axios.get(
        `https://api.mercadolibre.com/items/${itemId}/description`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );
      return response.data.plain_text;
    } catch (error) {
      // No lanzamos el error aquí porque la descripción es opcional
      return '';
    }
  }

  async fetchUserDetails(userId, accessToken) {
    try {
      const response = await axios.get(
        `https://api.mercadolibre.com/users/${userId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching user details:', error);
      // Si falla, retornar objeto con valores por defecto
      return {
        nickname: 'Cliente',
        first_name: '',
        last_name: ''
      };
    }
  }

  async getLatestQuestions(user) {
    try {
      // Obtener la cuenta del usuario
      const account = await Account.findOne({ email: user.email });
      if (!account) {
        throw new Error('No se encontró la cuenta');
      }

      // Obtener los canales del usuario
      const channels = await Channel.find({
        account: account._id,
        platform: 'mercadolibre'
      });

      // Obtener las últimas 10 preguntas
      const questions = await Question.find({
        channel: { $in: channels.map(c => c._id) }
      })
      .sort({ dateCreated: -1 })
      .limit(200)
      .populate('channel')
      .lean();

      // Formatear las preguntas para la vista
      return questions.map(q => ({
        id: q._id,
        question: q.text,
        answer: q.answer?.text || null,
        status: q.status,
        date: q.dateCreated,
        product: {
          title: q.item.title,
          thumbnail: q.item.thumbnail,
          price: q.item.price
        },
        user: {
          nickname: q.fromUser.nickname
        }
      }));

    } catch (error) {
      console.error('Error getting latest questions:', error);
      throw error;
    }
  }

  async analyzeAndFindRelatedProduct(question, channel) {
    try {
      // Analizar la pregunta con GPT
      const completion = await openai.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `Analyze if the question is asking about a product that could match what the customer wants, even if it's not exactly what they're asking for.
            Current product:
            Title: ${question.item.title}
            Price: ${question.item.price}
            Characteristics: ${question.item.attributes
              .filter(attr => attr.value_name)
              .map(attr => `${attr.name}: ${attr.value_name}`)
              .join(', ')}

            Response format JSON:
            {
              "isOtherProduct": boolean,
              "searchTerms": string (extract main keywords for search, be generic. Example: for "taza roja pokemon" use "taza pokemon"),
              "type": "VARIANT" | "SIMILAR" | "CATEGORY",
              "details": {
                "mainCategory": string (example: "taza", "vaso", etc),
                "features": string[] (relevant features mentioned, max 3),
                "keywords": string[] (alternative search terms)
              },
              "flexibility": "HIGH" | "MEDIUM" | "LOW" (how flexible we can be with matches)
            }`
          },
          {
            role: "user",
            content: question.text
          }
        ],
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        temperature: 0,
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(completion.choices[0].message.content);
      console.log('Análisis de pregunta:', analysis);

      if (!analysis.isOtherProduct) {
        return null;
      }

      // Construir múltiples queries de búsqueda
      let searchQueries = [];
      
      // Query principal
      searchQueries.push(analysis.searchTerms);

      // Queries alternativos basados en keywords y categoría principal
      if (analysis.details.keywords) {
        searchQueries = searchQueries.concat(analysis.details.keywords);
      }

      // Si la flexibilidad es alta, agregar búsquedas más genéricas
      if (analysis.flexibility === 'HIGH') {
        searchQueries.push(analysis.details.mainCategory);
        if (analysis.details.features) {
          searchQueries = searchQueries.concat(
            analysis.details.features.map(feature => 
              `${analysis.details.mainCategory} ${feature}`
            )
          );
        }
      }

      // Eliminar duplicados y strings vacíos
      searchQueries = [...new Set(searchQueries)].filter(Boolean);
      console.log('Queries de búsqueda:', searchQueries);

      // Buscar productos con múltiples queries
      let allProducts = [];
      for (const query of searchQueries) {
        const products = await this.searchUserProducts(
          channel.credentials.accessToken,
          channel.credentials.userId,
          query
        );
        allProducts = allProducts.concat(products);
      }

      // Eliminar duplicados por ID
      allProducts = [...new Set(allProducts)];
      console.log('Total productos encontrados:', allProducts.length);

      if (allProducts.length === 0) {
        return null;
      }

      // Obtener detalles del producto más relevante
      const productDetails = await this.fetchItemDetails(
        allProducts[0],
        channel.credentials.accessToken
      );

      return {
        id: productDetails.id,
        title: productDetails.title,
        permalink: productDetails.permalink,
        price: productDetails.price,
        thumbnail: productDetails.thumbnail,
        searchType: analysis.type,
        matchDetails: analysis.details
      };

    } catch (error) {
      console.error('Error analyzing and finding related product:', error);
      return null;
    }
  }

  async searchUserProducts(accessToken, userId, query) {
    try {
      const response = await axios.get(
        `https://api.mercadolibre.com/users/${userId}/items/search`,
        {
          params: {
            q: query,
            status: 'active'
          },
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      return response.data.results || [];
    } catch (error) {
      console.error('Error searching user products:', error);
      return [];
    }
  }
}

module.exports = new QuestionService(); 