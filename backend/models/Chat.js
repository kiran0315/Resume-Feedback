const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
  sender:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:           { type: String },
  type:           { type: String, enum: ['text', 'system'], default: 'text' },
  read:           { type: Boolean, default: false },
}, { timestamps: true });

const ConversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  expertId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastMessage:  { type: String },
  lastAt:       { type: Date, default: Date.now },
  roomId:       { type: String },
}, { timestamps: true });

const Message     = mongoose.model('Message', MessageSchema);
const Conversation= mongoose.model('Conversation', ConversationSchema);

module.exports = { Message, Conversation };
