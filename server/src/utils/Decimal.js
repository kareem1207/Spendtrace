const Decimal = require('decimal.js');

// Preserve fractional charges while adding large bills and applying credits.
module.exports = Decimal.clone({ precision: 55 });
