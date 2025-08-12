const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true }, // Price in your local currency
  description: { type: String },
  limits: {
    assistants: { type: Number, default: 0 }, // Number of assistants allowed in the plan
    users: { type: Number, default: 0 }, // Number of users allowed in the plan
    socialPublications: { type: Number, default: 0 }, // Number of social publications allowed in the plan
    marketPlacePublications: { type: Number, default: 0 }, // Number of marketplace publications allowed in the plan
    marketPlaceResponses: { type: Number, default: 0 }, // Number of marketplace responses allowed in the plan
    knowledgeBase: { type: Number, default: 0 }, // Number of knowledge base articles allowed in the plan
  },
  businessLimits: {
    assistants: String,
    users: String,
    socialPublications: String,
    marketPlacePublications: String,
    marketPlaceResponses: String,
    support: String,
    knowledgeBase: String,
  },
  dlocalPlanId: { type: Number }, // Store DLocal Go product/subscription ID if necessary
  subscriptionUrl: { type: String }, // Store DLocal Go subscription URL if necessary
});

module.exports = mongoose.model('Plan', planSchema);