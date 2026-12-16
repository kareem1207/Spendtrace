// Billing stays in USD. Only the account's display preference can change.
export const currencies = [
  'USD', 'INR', 'CNY', 'GBP', 'EUR', 'AED', 'AUD', 'BDT', 'BRL', 'CAD',
  'CHF', 'DKK', 'HKD', 'IDR', 'JPY', 'KRW', 'MXN', 'MYR', 'NOK', 'NZD',
  'PHP', 'PKR', 'PLN', 'SAR', 'SEK', 'SGD', 'THB', 'TRY', 'TWD', 'VND', 'ZAR',
];

export const preferences = ['auto', ...currencies];
