const mongoose = require('mongoose');
const { preferences } = require('../../shared/currencies.mjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: { type: String, required: true, select: false },
  displayCurrency: { type: String, enum: preferences, default: 'auto' },
}, { timestamps: true });

// Newly created users still have the hash in memory. Only expose public fields.
userSchema.methods.toJSON = function () {
  return { id: this.id, name: this.name, email: this.email };
};

module.exports = mongoose.model('User', userSchema);
