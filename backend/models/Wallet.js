const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  type:        { type: String, enum: ['credit', 'debit'], required: true },
  amount:      { type: Number, required: true },
  description: { type: String },
  status:      { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  reference:   { type: String },
  createdAt:   { type: Date, default: Date.now },
});

const WalletSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  balance:      { type: Number, default: 0 },
  transactions: [TransactionSchema],
}, { timestamps: true });

module.exports = mongoose.model('Wallet', WalletSchema);