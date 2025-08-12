const schedule = require('node-schedule');
const Account = require('../models/account');
const questionService = require('../service/questions');
const Channel = require('../models/channels');
const mongoose = require('mongoose');

class FetchQuestionsJob {
  constructor() {
    this.job = null;
  }

  start() {
    // Ejecutar cada 30 segundos
    // Los campos son: segundo minuto hora díaDelMes mes díaDeLaSemana
    this.job = schedule.scheduleJob('*/15 * * * * *', async () => {
      try {
        console.log('Iniciando job de búsqueda de preguntas...', new Date().toISOString());
        
        // Obtener todas las cuentas con canal de ML activo
        const channels = await Channel.find({
          platform: 'mercadolibre',
          isActive: true,
        });

        console.log(`Procesando ${channels.length} canales activos`);

        for (const channel of channels) {
          try {
            const account = await Account.findOne({
              _id: new mongoose.Types.ObjectId(channel.account),
              'limits.marketPlaceResponses': { $gt: 0 }
            });
            
            if (!account) {
              break;
            }
            const result = await this.fetchQuestionsWithRetry(account);
            console.log(`Cuenta ${account._id}: ${result.processed} preguntas procesadas de ${result.total}`);
          } catch (error) {
            console.error(`Error procesando cuenta ${channel._id}:`, error.message);
            // Continuar con la siguiente cuenta
          }
        }

        console.log('Job de preguntas completado', new Date().toISOString());
      } catch (error) {
        console.error('Error en job de preguntas:', error);
      }
    });

    console.log('Job de preguntas programado para ejecutar cada 30 segundos');
  }

  stop() {
    if (this.job) {
      this.job.cancel();
      console.log('Job de preguntas detenido');
    }
  }

  async fetchQuestionsWithRetry(account, maxRetries = 3, initialDelay = 1000) {
    let retries = 0;
    
    while (retries < maxRetries) {
      try {
        // Intento de obtener preguntas
        const result = await questionService.fetchNewQuestions(account);
        return result;
      } catch (error) {
        retries++;
        
        if (retries >= maxRetries) {
          console.error(`Error máximo de reintentos alcanzado: ${error.message}`);
          throw error;
        }
        
        // Incrementar el tiempo de espera exponencialmente
        const delay = initialDelay * Math.pow(2, retries - 1);
        console.log(`Reintento ${retries}/${maxRetries} después de ${delay}ms`);
        
        // Esperar antes del siguiente intento
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}

module.exports = new FetchQuestionsJob(); 