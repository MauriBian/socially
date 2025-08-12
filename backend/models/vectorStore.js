const mongoose = require('mongoose');

const vectorStoreSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  },
  file_ids: {
    type: Array,
    required: true,
  },
  object: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true
  },
  created_at: {
    type: Number
  },
  bytes: {
    type: Number
  },
  file_counts: {
  }
})

module.exports = mongoose.model('VectorStore', vectorStoreSchema);