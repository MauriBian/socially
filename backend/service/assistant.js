const Assistant = require('../models/assistant');
const OpenAIClientSingleton = require('../client/openai')
const openai = OpenAIClientSingleton.getInstance();
const fs = require('fs');
const Account = require('../models/account');
const File = require('../models/files');
const VectorStore = require('../models/vectorStore');
const pdfParse = require('pdf-parse');
const knowledgePrompt = require('../prompts/knowledge');
const path = require('path');
const mammoth = require('mammoth');
const jinaClient = require('../client/jina');
const instructionsPrompt = require('../prompts/instructions');
const tinycolor = require('tinycolor2');
const Session = require('../models/session');
const openAIService = require('../service/openai');
const Channel = require('../models/channels');
const mlInstructions = require('../prompts/answerML');

exports.createAssistant = async (data, user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    if (account.limits.assistants <= 0) {
      throw new Error('No tienes más asistentes disponibles.');
    }
    const assistant = await openai.beta.assistants.create({
      instructions: instructionsPrompt(data.name, data.tone, data.description, data.brand),
      name: data.name,
      tools: [{ type: "file_search" }],
      tool_resources: {
        file_search: {
          vector_store_ids: [data.knowledgeBase.id]
        }
      },
      model: "gpt-4o-mini"
    });

    const paleta = [
      '#FFD7EF', '#FFBF23', '#FFE7F6', '#FFD5EE', '#9B59B6', 
      '#8E44AD', '#1ABC9C', '#16A085', '#D68910',
      '#E84393', '#F7D6E0', '#C39BD3', '#6C3483', 
      '#FFC300', '#F4D03F', '#FF5733', 
      '#2ECC71', '#27AE60', '#ABEBC6', 
      '#3498DB', '#85C1E9', '#5D6D7E', 
      '#FDEDEC', '#F7F9F9', '#F5EEF8', 
      '#FF6F61', '#F9E79F', '#AED6F1', '#D5F5E3', '#7FB3D5', 
      '#5B2C6F', '#F1948A', '#D98880', '#873600', '#1D8348',
      '#FFAA4C', '#CC99FF', '#B8E986', '#A569BD', '#45B39D',
      '#BB8FCE', '#F8C471', '#7DCEA0', '#F5B7B1', '#EB984E',
      '#AF7AC5', '#AED581', '#82E0AA', '#76D7C4', '#58D68D'
    ];
    // Escoger un color aleatorio
    const colorBase = paleta[Math.floor(Math.random() * paleta.length)];
    
    // Aclarar el color base
    let colorAclarado = tinycolor(colorBase)
    
    const bdAssistant = await Assistant.create({
      id: assistant.id,
      name: data.name,
      user: account._id,
      instructions: assistant.instructions,
      model: assistant.model,
      brand: data.brand,
      tone: data.tone,
      description: data.description,
      knowledgeBase: data.knowledgeBase,
      color: colorAclarado
    });

    account.limits.assistants -= 1;
    await account.save();

    // Verificar si ya existe el canal de MercadoLibre
    const existingChannel = await Channel.findOne({ 
      account: account._id,
      platform: 'mercadolibre'
    });

    // Solo crear el canal si no existe
    if (!existingChannel) {
      const defaultChannel = new Channel({
        account: account._id,
        platform: 'mercadolibre',
        isActive: false,
        credentials: {},
        config: {
          selectedAssistant: null,
          automaticResponses: {
            keywordResponses: [],
            sensitiveResponses: {
              warranty: '',
              returns: '',
              shipping: ''
            }
          },
          generalSettings: {
            showPrices: false,
            checkStock: true,
            blockCompetitive: true
          }
        }
      });

      await defaultChannel.save();
    }

    return bdAssistant;
  } catch (error) {
    console.error('Error al crear asistente:', error);
    throw error;
  }
};

exports.editAssistant = async (data, user) => {
  try {
    const assistant = await Assistant.findOne({ id: data.id });

    assistant.name = data.name;
    assistant.tone = data.tone;
    assistant.description = data.description;
    assistant.brand = data.brand;
    assistant.training = data.training;
    assistant.knowledgeBase = data.knowledgeBase;

    await assistant.save();

    await openai.beta.assistants.update(
      assistant.id,
      {
        instructions: instructionsPrompt(data.name, data.tone, data.description, data.brand),
        name: data.name,
        tools: [{ type: "file_search" }],
        tool_resources: {
          file_search: {
            vector_store_ids: [data.knowledgeBase.id]
          }
        },
        model: "gpt-4o-mini"
      });

    return assistant;
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.chatWithAssistant = async ({
  assistantId,
  message,
  username,
  avatar,
  channel,
  conversationId
}, res) => {
  try {
    const assistant = await Assistant.findOne({ id: assistantId });
    const account = await Account.findOne({ _id: assistant.user});
    let session = await Session.findOne({ assistantId, conversationId });
    if (!session) {
      const thread = await openAIService.createThread(true, assistant);
      session = new Session({ assistantId: assistantId, conversationId, threadId: thread.id, username, avatar, channel, conversation: [], user: account._id });
    }
    session.conversation.push({ text: message, user: 'human' });
    await openAIService.addMessageToThread(session.threadId, message);
    await openAIService.createRun(assistantId, session.threadId, res, session, assistant,);
  
    await session.save();
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.createKnowledgeBase = async ({ urls, files, name, user }) => {
  try {
    const account = await Account.findOne({ email: user.email });
    if (account.limits.knowledgeBase <= 0) {
      throw new Error('No tienes más repositorios de información disponibles.');
    }
    const fileArray = [];
    for (const file of files) {
      const originalName = file.originalname;
      const fileName = originalName.split('.')[0];
      const buffer = file.buffer;
      const extension = originalName.split('.')[1].toLowerCase();

      let textoToFile = ''

      if (extension === 'pdf') {
        const { text } = await pdfParse(buffer);
        textoToFile = text
      }

      if (extension === 'txt') {
        textoToFile = await buffer.toString('utf8');
      }

      if (extension === 'docx') {
        textoToFile = await convertDocxToText(buffer);
      }

      const knowledgeBase = await openai.chat.completions.create({
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        messages: [
          {
            role: 'system',
            content: knowledgePrompt(textoToFile),
          },
          {
            role: 'user',
            content: 'Generate a knowledge base for the given text',
          },
        ],
        temperature: 0.5,
      });

      const finalText = knowledgeBase.choices[0].message.content;

      const tempFilePath = await createTempTextFile(finalText, fileName);

      const response = await openai.files.create({
        file: fs.createReadStream(tempFilePath),
        purpose: "assistants",
      });

      const createdFile = await File.create({
        fileName: originalName,
        id: response.id,
        user: account._id,
      });

      fileArray.push(createdFile);

      fs.unlinkSync(tempFilePath);
    }

    urls = urls.filter((url) => url !== '');

    for (const url of urls) {
      const jinaResponse = await jinaClient(url)

      let finalText = '';

      const knowledgeBase = await openai.chat.completions.create({
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        messages: [
          {
            role: 'system',
            content: knowledgePrompt(jinaResponse),
          },
          {
            role: 'user',
            content: 'Generate a knowledge base for the given text',
          },
        ],
        temperature: 0.5,
      });

      finalText += knowledgeBase.choices[0].message.content;
  
      
      const tempFilePath = await createTempTextFile(finalText, 'jina');

      const response = await openai.files.create({
        file: fs.createReadStream(tempFilePath),
        purpose: "assistants",
      });

      const createdFile = await File.create({
        fileName: url,
        id: response.id,
        user: account._id,
      });

      fileArray.push(createdFile);

      fs.unlinkSync(tempFilePath);
    }

    const vectorStore = await openai.beta.vectorStores.create({
      name: name,
      file_ids: fileArray.map((file) => file.id),
    });

    const createdVectorStore = await VectorStore.create({
      id: vectorStore.id,
      account: account._id,
      object: vectorStore.object,
      name: vectorStore.name,
      created_at: vectorStore.created_at,
      bytes: vectorStore.bytes,
      file_counts: vectorStore.file_counts,
      file_ids: fileArray.map((file) => file.id)
    })

    account.limits.knowledgeBase -= 1;
    await account.save();

    return createdVectorStore

  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.uploadFiles = async ({ urls, files, name, user, knowledgeBaseId }) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const fileArray = [];
    for (const file of files) {
      const originalName = file.originalname;
      const fileName = originalName.split('.')[0];
      const buffer = file.buffer;
      const extension = originalName.split('.')[1].toLowerCase();

      let textoToFile = ''

      if (extension === 'pdf') {
        const { text } = await pdfParse(buffer);
        textoToFile = text
      }

      if (extension === 'txt') {
        textoToFile = await buffer.toString('utf8');
      }

      if (extension === 'docx') {
        textoToFile = await convertDocxToText(buffer);
      }

      const knowledgeBase = await openai.chat.completions.create({
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        messages: [
          {
            role: 'system',
            content: knowledgePrompt(textoToFile),
          },
          {
            role: 'user',
            content: 'Generate a knowledge base for the given text',
          },
        ],
        temperature: 0.5,
      });

      const finalText = knowledgeBase.choices[0].message.content;

      const tempFilePath = await createTempTextFile(finalText, fileName);

      const response = await openai.files.create({
        file: fs.createReadStream(tempFilePath),
        purpose: "assistants",
      });

      const createdFile = await File.create({
        fileName: originalName,
        id: response.id,
        user: account._id,
      });

      fileArray.push(createdFile);

      fs.unlinkSync(tempFilePath);
    }

    urls = urls.filter((url) => url !== '');

    for (const url of urls) {
      const jinaResponse = await jinaClient(url)

      let finalText = '';

      const knowledgeBase = await openai.chat.completions.create({
        model: OpenAIClientSingleton.MODELS.text.gpt4oMini,
        messages: [
          {
            role: 'system',
            content: knowledgePrompt(jinaResponse),
          },
          {
            role: 'user',
            content: 'Generate a knowledge base for the given text',
          },
        ],
        temperature: 0.5,
      });

      finalText += knowledgeBase.choices[0].message.content;
  
      
      const tempFilePath = await createTempTextFile(finalText, 'jina');

      const response = await openai.files.create({
        file: fs.createReadStream(tempFilePath),
        purpose: "assistants",
      });

      const createdFile = await File.create({
        fileName: url,
        id: response.id,
        user: account._id,
      });

      fileArray.push(createdFile);

      fs.unlinkSync(tempFilePath);
    }

    const vectorStore = await VectorStore.findOne({ id: knowledgeBaseId });

    const allFiles = vectorStore.file_ids.concat(fileArray.map((file) => file.id))
    await VectorStore.updateOne({ id: knowledgeBaseId }, { file_ids: allFiles });


    await openai.beta.vectorStores.fileBatches.create(
      knowledgeBaseId,
      {
        file_ids: allFiles
      }
    );

    return fileArray

  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.getAllAssistants = async (user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const assistants = await Assistant.find({ user: account._id });
    return assistants;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.editKnowledgeBaseName = async (data, user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const vectorStore = await VectorStore.findOne({ account: account._id, id: data.id });
    vectorStore.name = data.name;
    await openai.beta.vectorStores.update(
      vectorStore.id,
      {
        name: data.name
      }
    );
    await vectorStore.save();
    return vectorStore;
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.getKnowledgeBaseFiles = async (id) => {
  try {
    const vectorStore = await VectorStore.findOne({ id });
    const files = await File.find({ id: { $in: vectorStore.file_ids } });
    return files;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.getKnowledgeBase = async (user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const vectorStore = await VectorStore.find({ account: account._id });
    const files = await File.find({ id: { $in: vectorStore.file_ids } });
    return {
      name: vectorStore.name,
      files: files,
      vectorStore: vectorStore
    }
  } catch (error) {
    throw new Error(error.message);
  }
}

exports.deleteFile = async (fileId, knowledgeId) => {
  try {
    const vectorStore = await VectorStore.findOne({ id: knowledgeId });
    const files = await File.find({ id: { $in: vectorStore.file_ids } });
    const file = files.find(file => file.id === fileId);
    await openai.files.del(file.id);
    await File.deleteOne({ id: file.id });
    vectorStore.file_ids = vectorStore.file_ids.filter(id => id !== fileId);
    await VectorStore.findOneAndUpdate({ id: knowledgeId }, { file_ids: vectorStore.file_ids });
    return vectorStore;
  } catch (error) {
    throw new Error(error.message);
  }
}

exports.editFileName = async (fileId, knowledgeId, name) => {
  try {
    const vectorStore = await VectorStore.findOne({ id: knowledgeId });
    const files = await File.find({ id: { $in: vectorStore.file_ids } });
    const file = files.find(file => file.id === fileId);
    file.fileName = name;
    await File.findOneAndUpdate({ id: file.id }, { fileName: name });
    return vectorStore;
  } catch (error) {
    throw new Error(error.message);
  }
}

exports.deleteKnowledgeBase = async (user, id) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const vectorStore = await VectorStore.findOne({ account: account._id, id });
    account.limits.knowledgeBase += 1;
    await account.save();
    const files = await File.find({ id: { $in: vectorStore.file_ids } });
    for (const file of files) {
      try {
        await openai.files.del(file.id);
      } catch (error) {
        console.log(error)
      }
      await File.deleteOne({ id: file.id });
    }
    if (!vectorStore) {
      throw new Error('No se encontró el repositorio de información.');
    }
    const deletedVectorStore = await openai.beta.vectorStores.del(
      vectorStore.id,
    );
    await VectorStore.deleteOne({ id: vectorStore.id });
    return deletedVectorStore;
  } catch (error) {
    throw new Error(error.message);
  }
}

exports.deleteAssistant = async (user, assistant) => {
  try {
    const account = await Account.findOne({ email: user.email });

    // Buscar canales que usen este asistente
    const channels = await Channel.find({
      account: account._id,
      'config.selectedAssistant': assistant.id
    });

    // Desvincular el asistente de todos los canales que lo usen
    for (const channel of channels) {
      channel.config.selectedAssistant = null;
      await channel.save();
    }

    // Eliminar el asistente de OpenAI
    await openai.beta.assistants.del(assistant.id);

    // Eliminar el asistente de la base de datos
    await Assistant.findOneAndDelete({ id: assistant.id, user: account._id });

    // Actualizar límites de la cuenta
    account.limits.assistants += 1;
    await account.save();

    return {
      success: true,
      message: 'Asistente eliminado correctamente'
    };
  } catch (error) {
    console.error('Error al eliminar asistente:', error);
    throw error;
  }
};

exports.getSession = async (conversationId) => {
  try {
    const session = await Session.findOne({ conversationId });
    return session;
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
}

exports.getAssistant = async (assistantId) => {
  try {
    const assistant = await Assistant.findOne({ id: assistantId });
    return assistant;
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
}

const createTempTextFile = (text, fileName) => {
  return new Promise((resolve, reject) => {
    const tempFilePath = path.join(__dirname, fileName + '.txt'); // Ruta del archivo temporal
    fs.writeFile(tempFilePath, text, 'utf8', (err) => {
      if (err) {
        console.log(err)
        return reject('Error al crear el archivo de texto.');
      }
      resolve(tempFilePath); // Retorna la ruta del archivo temporal
    });
  });
};

const convertDocxToText = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value; // Texto extraído del archivo
  } catch (error) {
    console.error('Error al convertir el archivo:', error);
    throw error;
  }
};

exports.sendMercadoLibreAnswer = async (user, assistantId, question, res, username = 'Usuario', isSimulated = false, productContext = null, conversationId = null) => {
  try {
    const assistant = await Assistant.findOne({ id: assistantId });
    if (!assistant) {
      throw new Error('No se encontró el asistente');
    }

    const account = await Account.findOne({ email: user.email });

    // Verificar si el asistente está vinculado a MercadoLibre y activo
    const mlChannel = await Channel.findOne({
      account: account._id,
      platform: 'mercadolibre',
      'config.selectedAssistant': assistantId
    });

    if (account.limits.marketPlaceResponses <= 0 && !isSimulated) {
      throw new Error('No tienes respuestas de Marketplace disponibles');
    }

    if (!mlChannel) {
      throw new Error('El asistente no está configurado o activo para MercadoLibre');
    }

    // Configurar headers para streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let session = await Session.findOne({ 
      assistantId, 
      conversationId: conversationId || 'MercadoLibre-Simulator'
    });

    if (!session) {
      const thread = await openAIService.createThread(true, assistant);
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random`;
      
      session = new Session({ 
        assistantId: assistantId, 
        conversationId: conversationId || 'MercadoLibre-Simulator',
        threadId: thread.id, 
        username, 
        avatar: avatarUrl,
        channel: 'mercadolibre', 
        conversation: [], 
        user: account._id 
      });
    }
    
    let finalQuestion = question;
    
    // Si hay contexto del producto, agregarlo al mensaje
    if (productContext) {
      finalQuestion = `
        Context: I am asking about this product:
        - Product: ${productContext.title}
        - Price: $${productContext.price}
        - Condition: ${productContext.condition}
        - Warranty: ${productContext.warranty}
        - Stock: ${productContext.stock} units available
        - Description: ${productContext.description}
        ${productContext.relatedProduct  && productContext.title !== productContext.relatedProduct.title ? `
        Related Product:
        - Title: ${productContext.relatedProduct.title}
        - Price: $${productContext.relatedProduct.price}
        - Type: ${productContext.relatedProduct.searchType}
        - Url: ${productContext.relatedProduct.permalink}
        - Match Details: ${Object.entries(productContext.relatedProduct.matchDetails)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ')}
        ` : ''}

        Product Characteristics:
        ${productContext.characteristics
          .map(char => `- ${char.key}: ${char.value}`)
          .join('\n')}

        ${productContext.variations && productContext.variations.length > 0 ? `
        Available Variations:
        ${productContext.variations
          .map(variation => `- ${variation.combinations} (Price: $${variation.price}, Stock: ${variation.stock})`)
          .join('\n')}
        ` : ''}

        Payment Information:
        - Installments: ${productContext.installments} payments
        - Shipping: ${productContext.shipping}

        My question is: ${question}
      `;
    }

    console.log('Final question:', finalQuestion);

    session.conversation.push({ 
      text: question, 
      user: 'human',
      isSimulated: isSimulated 
    });

    console.log('Descontando respuesta de Marketplace')
    if (!isSimulated) {
      account.limits.marketPlaceResponses -= 1;
      await account.save();
    }
    await session.save();
    
    await openAIService.addMessageToThread(session.threadId, finalQuestion);
    const instructions = mlInstructions(assistant.name, assistant.tone, assistant.description, assistant.brand, mlChannel.config.automaticResponses.keywordResponses, mlChannel.config.automaticResponses.sensitiveResponses, mlChannel.config.generalSettings.showPrices, mlChannel.config.generalSettings.checkStock, mlChannel.config.generalSettings.blockCompetitive, productContext.isService);
    await openAIService.createRun(assistantId, session.threadId, res, session, assistant, instructions);

  } catch (error) {
    console.error('Error en servicio sendMercadoLibreAnswer:', error);
    // Enviar error en el stream
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
};

// Agregar nuevo método para obtener preguntas simuladas
exports.getSimulatedQuestions = async (assistantId, conversationId) => {
  try {
    const session = await Session.findOne({ 
      assistantId, 
      conversationId: conversationId || 'MercadoLibre-Simulator'
    });
    
    if (!session) return [];
    
    const conversation = [];
    for (let i = 0; i < session.conversation.length; i += 2) {
      if (i + 1 < session.conversation.length) {
        const question = session.conversation[i];
        const answer = session.conversation[i + 1];
        if (question.user === 'human' && answer.user === 'assistant') {
          console.log(answer.text)
          conversation.push({
            question: question.text,
            answer: answer.text,
            timestamp: question.timestamp
          });
        }
      }
    }

    return conversation;
  } catch (error) {
    console.error('Error getting simulated questions:', error);
    throw error;
  }
};

exports.generateSampleProduct = async (assistant) => {
  try {
    if (assistant.sampleProduct.title) {
      return assistant.sampleProduct;
    }

    const prompt = `
      Based on this company description: "${assistant.description}"
      And considering they are called: "${assistant.brand}"

      Generate a sample product that this company might sell on MercadoLibre. If you can't determine a relevant product, generate a sneaker/shoe product.

      IMPORTANT: The product title must be in Spanish.

      Return the data in this exact JSON format:
      {
        "title": "Product name and brief description IN SPANISH",
        "price": number (between 5000 and 500000),
        "soldCount": number (between 50 and 500),
        "installments": number (6, 12, or 18),
        "shipping": "free" or "paid",
        "warranty": number (months, between 1 and 24),
        "image": "https://http2.mlstatic.com/D_NQ_NP_2X_dummy.jpg",
        "stock": number (between 1 and 100),
        "characteristics": [
          { "key": "string", "value": "string" },
          { "key": "string", "value": "string" },
          { "key": "string", "value": "string" }
        ]
      }

      Example of title format:
      - "Smart TV Samsung 50 Pulgadas Crystal UHD 4K Bluetooth"
      - "Zapatillas Deportivas Running Premium Ultralivianas"
      - "Notebook HP 15.6\\" Core i5 8GB RAM 256GB SSD"

      The response should be ONLY the JSON object, nothing else.
      `;

    const completion = await openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-3.5-turbo",
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const productData = JSON.parse(completion.choices[0].message.content);
    
    // Guardar el producto generado en el asistente
    assistant.sampleProduct = productData;
    await assistant.save();

    return productData;

  } catch (error) {
    console.error('Error generating sample product:', error);
    const defaultProduct = {
      title: "Zapatillas Deportivas Running Premium Ultralivianas",
      price: 45999,
      soldCount: 150,
      installments: 12,
      shipping: "free",
      warranty: 6,
      image: "https://http2.mlstatic.com/D_NQ_NP_2X_dummy.jpg",
      stock: 25,
      characteristics: [
        { key: "Material", value: "Mesh transpirable" },
        { key: "Suela", value: "Goma antideslizante" },
        { key: "Uso recomendado", value: "Running/Jogging" }
      ]
    };

    // Guardar el producto por defecto si hay error
    if (!assistant.sampleProduct) {
      assistant.sampleProduct = defaultProduct;
      await assistant.save();
    }

    return defaultProduct;
  }
};