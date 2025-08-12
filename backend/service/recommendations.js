const Tip = require('../models/tip');
const Session = require('../models/session');
const Account = require('../models/account');
const Assistant = require('../models/assistant');
const mongoose = require('mongoose');

exports.generateEcommerceTips = async () => {
  try {
    
    // Obtener tips ordenados
    const tips = await Tip.find().sort('order');
    return tips;
  } catch (error) {
    console.error('Error obteniendo tips:', error);
    throw error;
  }
};

exports.getMercadoLibreSessions = async (user) => {
  try {
    const account = await Account.findOne({ email: user.email });
    const assistants = await Assistant.find({ user: new mongoose.Types.ObjectId(account._id) });
    const sessions = await Session.find({ 
      assistantId: { $in: assistants.map(assistant => assistant.id) },
      channel: 'mercadolibre'
    })
    .sort({ 'created_at': -1 })
    .limit(3);  // Cambiado de 5 a 3 sesiones

    return sessions.map(session => {
      const conversation = session.conversation;
      const lastQuestion = conversation[conversation.length - 2] || {};
      const lastAnswer = conversation[conversation.length - 1] || {};

      return {
        question: lastQuestion.text || '',
        answer: lastAnswer.text || '',
        simulated: lastQuestion.isSimulated || false,
        date: session.created_at,
        assistantName: session.username
      };
    });
  } catch (error) {
    console.error('Error obteniendo sesiones:', error);
    throw error;
  }
}; 