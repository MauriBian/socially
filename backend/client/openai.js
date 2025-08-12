const OpenAI = require('openai');

module.exports = class OpenAIClientSingleton {
  static instance = null;

  static MODELS = {
    text: {
      gpt4: 'gpt-4',
      gpt4o: 'gpt-4o',
      gpt4oMini: 'gpt-4o-mini',
      gpt3_5_turbo: 'gpt-3.5-turbo',
    },
    stt: {
      whisper: 'whisper',
    },
    img: {
      dalle: 'dall-e-3',
    },
    tts: {
      tts_1: 'tts-1',
    },
    mod: {
      openai: 'text-moderation-007',
    },
    emb: {
      ada: 'text-embedding-ada-002',
      small: 'text-embedding-3-small',
      large: 'text-embedding-3-large',
    },
  };

  openai;

  constructor() {
    this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
  }

  static getInstance(){
    if (!OpenAIClientSingleton.instance) {
      OpenAIClientSingleton.instance = new OpenAIClientSingleton().openai;
    }
    return OpenAIClientSingleton.instance;
  }
}
