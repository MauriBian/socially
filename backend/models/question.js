const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  questionId: {
    type: String,
    required: true
  },
  itemId: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['UNANSWERED', 'ANSWERED', 'BANNED', 'DELETED'],
    required: true
  },
  dateCreated: {
    type: Date,
    required: true
  },
  fromUser: {
    id: {
      type: String,
      required: true
    },
    nickname: String
  },
  item: {
    title: String,
    price: Number,
    permalink: String,
    thumbnail: String,
    condition: String,
    warranty: String,
    category_id: String,
    available_quantity: Number,
    sold_quantity: Number,
    listing_type_id: String,
    description: String,
    attributes: [{
      id: String,
      name: String,
      value_name: String,
      value_id: String
    }],
    variations: [{
      id: Number,
      price: Number,
      attribute_combinations: [{
        name: String,
        value_name: String
      }],
      available_quantity: Number,
      sold_quantity: Number
    }],
    pictures: [{
      id: String,
      url: String,
      size: String,
      max_size: String
    }]
  },
  answer: {
    text: String,
    status: String,
    dateCreated: Date
  },
  processed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Crear un índice compuesto de channel y questionId
questionSchema.index({ channel: 1, questionId: 1 });

module.exports = mongoose.model('Question', questionSchema); 