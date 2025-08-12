require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Import CORS middleware
const accountRoutes = require('./routes/account');
const subscriptionRoutes = require('./routes/subscription');
const errorHandler = require('./middlewares/errorHandler');
const assistantRoutes = require('./routes/assistant');
const planRoutes = require('./routes/plans');
const morgan = require('morgan');
const winston = require('winston');
require('./jobs/restartPlanLimits');
const fetchQuestionsJob = require('./jobs/fetchQuestions');
const channelRoutes = require('./routes/channel');
const recommendationsRoutes = require('./routes/recommendations');
const questionRoutes = require('./routes/question');
const mercadolibreRoutes = require('./routes/mercadolibre');
const bodyParser = require('body-parser');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp(),
      winston.format.printf(({ timestamp, level, message }) => {
          return `${timestamp} [${level}]: ${message}`;
      })
  ),
  transports: [new winston.transports.Console()]
});

const app = express();
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('dev', {
  stream: {
      write: (message) => logger.info(message.trim())
  }
}));
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true, 
}));

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Eliminar el índice existente si existe
    try {
      await mongoose.model('Question').collection.dropIndex('questionId_1');
    } catch (error) {
      // Ignorar error si el índice no existe
      if (error.code !== 27) {
        console.error('Error dropping index:', error);
      }
    }
  })
  .catch((err) => console.error('Could not connect to MongoDB:', err));

// Routes
app.use('/api/accounts', accountRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/channel', channelRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/ml', mercadolibreRoutes);

// Error handling middleware
app.use(errorHandler);

// Iniciar jobs
fetchQuestionsJob.start();

// Manejar el cierre graceful
process.on('SIGTERM', () => {
  console.log('SIGTERM recibido. Deteniendo jobs...');
  fetchQuestionsJob.stop();
  // ... otro código de cleanup ...
});

process.on('SIGINT', () => {
  console.log('SIGINT recibido. Deteniendo jobs...');
  fetchQuestionsJob.stop();
  // ... otro código de cleanup ...
});

// Start the server
const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});