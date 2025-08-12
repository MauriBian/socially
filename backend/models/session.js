const mongoose = require('mongoose');

// Define the schema
const sessionSchema = new mongoose.Schema({
  assistantId: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  },
  conversationId: {
    type: String,
    required: true,
  },
  threadId: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
    default: 'https://ui-avatars.com/api/?name=Usuario&background=random'
  },
  channel: {
    type: String,
    required: true,
  },
  conversation: [{
    text: String,
    user: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    isSimulated: {
      type: Boolean,
      default: false
    }
  }],
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

const Session = mongoose.model('Session', sessionSchema);

module.exports = Session;