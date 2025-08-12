const mongoose = require('mongoose');

// Define the schema
const assistantSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  brand: {
    type: String,
    required: true,
  },
  tone: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  knowledgeBase: {},
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  },
  instructions: {
    type: String,
    required: true,
  },
  model: {
    type: String,
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  sampleProduct: {
    title: String,
    price: Number,
    soldCount: Number,
    installments: Number,
    shipping: String,
    warranty: Number,
    image: String,
    stock: Number,
    characteristics: [{
      key: String,
      value: String
    }]
  }
});

const Assistant = mongoose.model('Assistant', assistantSchema);

module.exports = Assistant;