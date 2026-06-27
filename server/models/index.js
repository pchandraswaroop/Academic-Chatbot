const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
});

const knowledgeBaseSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  keywords: { type: [String], required: true },
  category: { type: String, required: true }
});

const chatLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  query: { type: String, required: true },
  response: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);
const ChatLogs = mongoose.model('ChatLogs', chatLogSchema);

module.exports = { User, KnowledgeBase, ChatLogs };
