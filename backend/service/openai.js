const OpenAIClientSingleton = require('../client/openai')
const openai = OpenAIClientSingleton.getInstance();
const chatPrompt = require('../prompts/chat');

const createAssistant = async (name, instructions, tools, model) => {
  const assistant = await openai.beta.assistants.create({
    name,
    instructions,
    tools,
    model,
  });
  return assistant;
}

const createThread = async () => {
  const thread = await openai.beta.threads.create();
  return thread;
}

const addMessageToThread = async (threadId, text) => {
  const message = await openai.beta.threads.messages.create(
    threadId,
    {
      role: "user",
      content: text
    }
  );
  return message
}

const createRun = async (assistantId, threadId, res, session, assistant, instructions) => {
  try {
    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: assistantId,
      instructions: instructions
    });

    while (true) {
      const runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
      
      if (runStatus.status === 'completed') {
        const messages = await openai.beta.threads.messages.list(threadId);
        const lastMessage = messages.data[0];
        
        // Enviar el contenido como un evento SSE
        res.write(`data: ${JSON.stringify({ content: lastMessage.content[0].text.value })}\n\n`);
        
        // Guardar en la sesión con el flag isSimulated
        session.conversation.push({
          text: lastMessage.content[0].text.value,
          user: 'assistant',
          isSimulated: session.conversationId === 'MercadoLibre-Simulator'
        });
        await session.save();
        
        res.end();
        break;
      } else if (runStatus.status === 'failed') {
        res.write(`data: ${JSON.stringify({ error: 'Error al generar la respuesta' })}\n\n`);
        res.end();
        break;
      }
      
      // Esperar antes de verificar el estado nuevamente
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error('Error en createRun:', error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
};

// Añade el método para generar imágenes
const generateImages = async (prompt) => {
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
      response_format: "url"
    });

    return response.data.map(image => ({
      url: image.url,
      title: prompt,
      thumbnail: image.url,
      width: 1024,
      height: 1024,
      source: 'DALL-E 3'
    }));
  } catch (error) {
    console.error('Error generando imágenes con DALL-E:', error);
    throw error;
  }
}

module.exports = {
  createAssistant,
  createThread,
  addMessageToThread,
  createRun,
  generateImages
}