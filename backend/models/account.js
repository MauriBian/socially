const e = require('express');
const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  plan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
    required: true,
  },
  limits: {
    assistants: { type: Number, default: 0 },
    users: { type: Number, default: 0 },
    socialPublications: { type: Number, default: 0 },
    marketPlacePublications: { type: Number, default: 0 },
    marketPlaceResponses: { type: Number, default: 0 },
    knowledgeBase: { type: Number, default: 0 },
  },
  expirateDate: { type: Date, default: Date.now },
  phone: { type: String, required: false},
  subscription: { 
    state: { type: String},
    planId: { type: String},
    subscriptionId: { type: String},
    date: { type: Date , default: Date.now}
  }
});

module.exports = mongoose.model('Account', accountSchema);
