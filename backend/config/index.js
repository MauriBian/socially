module.exports = {
  mongoURI: process.env.MONGO_URI,
  supabaseURL: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_KEY,
  clientUrl: process.env.CLIENT_URL,
  jinaKey: process.env.JINA_API_KEY,
  dlocalgoApiKey: process.env.DLOCALGO_API_KEY,
  dlocalgoApiSecret: process.env.DLOCALGO_API_SECRET,
  mercadolibre: {
    appId: process.env.MERCADOLIBRE_APP_ID,
    secretKey: process.env.MERCADOLIBRE_SECRET_KEY,
    redirectUri: process.env.MERCADOLIBRE_REDIRECT_URI
  },
  // Opción 2: Pixabay (alternativa gratuita)
  pixabay: {
    apiKey: process.env.PIXABAY_API_KEY || ''
  }
};