const mongoose = require('mongoose');

const chargeSchema = new mongoose.Schema({
  day: String,
  service: String,
  provider: String,
  region: String,
  account: String,
  cost: mongoose.Schema.Types.Decimal128,
}, { _id: false });

// A bounded file fits in one document. An import or removal is all-or-nothing.
const importSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, required: true },
  filename: String,
  uploadedBy: String,
  digest: String,
  currency: String,
  start: String,
  end: String,
  rowCount: Number,
  total: mongoose.Schema.Types.Decimal128,
  charges: { type: [chargeSchema], select: false },
}, { timestamps: true });

importSchema.index({ workspace: 1, digest: 1 }, { unique: true });

module.exports = mongoose.model('BillingImport', importSchema);
