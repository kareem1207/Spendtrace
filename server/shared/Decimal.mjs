import Decimal from 'decimal.js';

// Preserve fractional charges while adding large bills and applying credits.
export default Decimal.clone({ precision: 55 });
