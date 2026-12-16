const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, required: true },
  month: { type: String, required: true },
  service: { type: String, default: '' },
  amount: { type: Number, required: true },
  threshold: { type: Number, required: true },
}, { timestamps: true });

budgetSchema.index({ workspace: 1, month: 1, service: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
