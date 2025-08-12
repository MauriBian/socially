const mongoose = require('mongoose');
const vectorStore = require('./vectorStore');

const fileSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  }
});

module.exports = mongoose.model('File', fileSchema);