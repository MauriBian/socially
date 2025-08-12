const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true
  },
  platform: {
    type: String,
    enum: ['mercadolibre', 'whatsapp', 'instagram', 'facebook'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  credentials: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  config: {
    selectedAssistant: {
      type: String,
      default: null
    },
    automaticResponses: {
      keywordResponses: [{
        keyword: String,
        response: String
      }],
      sensitiveResponses: {
        warranty: String,
        returns: String,
        shipping: String
      }
    },
    generalSettings: {
      showPrices: {
        type: Boolean,
        default: false
      },
      checkStock: {
        type: Boolean,
        default: true
      },
      blockCompetitive: {
        type: Boolean,
        default: true
      }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  strict: false // Permite almacenar campos adicionales no definidos en el schema
});

// Middleware para actualizar updatedAt
channelSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Índices para mejorar las consultas
channelSchema.index({ account: 1, platform: 1 }, { unique: true });
channelSchema.index({ 'config.selectedAssistant': 1 });

module.exports = mongoose.model('Channel', channelSchema);
