const { currencies } = require('../../shared/currencies.mjs');
const AppError = require('../utils/AppError');

const quotes = currencies.filter(code => code !== 'USD');
const hour = 60 * 60 * 1000;
let cache;
let retryAt = 0;
let pending;

async function refresh() {
  // Request the same public rates for everyone. No account or billing data leaves the app.
  const url = 'https://api.frankfurter.dev/v2/rates?base=USD&quotes=' + quotes.join(',');
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    throw new Error('Rate provider unavailable');
  }

  const rows = await response.json();
  const rates = {};
  for (const { base, quote, rate, date } of rows) {
    const age = Date.now() - Date.parse(date + 'T00:00:00Z');
    // Allow weekends and bank holidays, but never use old or future quotes.
    if (base === 'USD' && quotes.includes(quote) && Number.isFinite(rate) && rate > 0
      && age >= 0 && age < 7 * 24 * hour) {
      rates[quote] = { rate, date };
    }
  }

  if (!Object.keys(rates).length) {
    throw new Error('No current exchange rates');
  }
  cache = rates;
  retryAt = Date.now() + hour;
}

async function getRates() {
  if (Date.now() >= retryAt) {
    if (!pending) {
      pending = refresh();
    }
    try {
      await pending;
    } catch {
      cache = null;
      retryAt = Date.now() + 30000;
    } finally {
      pending = null;
    }
  }
  if (!cache) {
    throw new AppError(503, 'Exchange rates are temporarily unavailable.');
  }
  return cache;
}

module.exports = { getRates };
