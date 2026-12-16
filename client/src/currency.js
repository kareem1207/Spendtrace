import { currencies } from '../../server/shared/currencies.mjs'

const zones = {
  INR: ['Asia/Kolkata', 'Asia/Calcutta'],
  CNY: ['Asia/Shanghai', 'Asia/Urumqi', 'Asia/Chongqing'],
  GBP: ['Europe/London', 'Europe/Belfast', 'Europe/Guernsey', 'Europe/Jersey', 'Europe/Isle_of_Man'],
  USD: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'America/Phoenix', 'America/Detroit', 'America/Anchorage', 'Pacific/Honolulu'],
  EUR: ['Europe/Amsterdam', 'Europe/Athens', 'Europe/Berlin', 'Europe/Brussels', 'Europe/Dublin',
    'Europe/Helsinki', 'Europe/Lisbon', 'Europe/Madrid', 'Europe/Paris', 'Europe/Rome',
    'Europe/Vienna', 'Europe/Luxembourg', 'Europe/Riga', 'Europe/Tallinn', 'Europe/Vilnius',
    'Europe/Bratislava', 'Europe/Ljubljana', 'Europe/Zagreb', 'Europe/Malta', 'Europe/Sofia'],
  AED: ['Asia/Dubai'],
  BDT: ['Asia/Dhaka'],
  BRL: ['America/Sao_Paulo', 'America/Manaus', 'America/Recife'],
  CAD: ['America/Toronto', 'America/Vancouver', 'America/Winnipeg', 'America/Edmonton',
    'America/Halifax', 'America/St_Johns', 'America/Regina'],
  CHF: ['Europe/Zurich'],
  DKK: ['Europe/Copenhagen'],
  HKD: ['Asia/Hong_Kong'],
  IDR: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Pontianak'],
  JPY: ['Asia/Tokyo'],
  KRW: ['Asia/Seoul'],
  MXN: ['America/Mexico_City', 'America/Tijuana', 'America/Cancun'],
  MYR: ['Asia/Kuala_Lumpur', 'Asia/Kuching'],
  NOK: ['Europe/Oslo'],
  NZD: ['Pacific/Auckland', 'Pacific/Chatham'],
  PHP: ['Asia/Manila'],
  PKR: ['Asia/Karachi'],
  PLN: ['Europe/Warsaw'],
  SAR: ['Asia/Riyadh'],
  SEK: ['Europe/Stockholm'],
  SGD: ['Asia/Singapore'],
  THB: ['Asia/Bangkok'],
  TRY: ['Europe/Istanbul', 'Asia/Istanbul'],
  TWD: ['Asia/Taipei'],
  VND: ['Asia/Ho_Chi_Minh', 'Asia/Saigon'],
  ZAR: ['Africa/Johannesburg'],
}

const euroRegions = 'AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ')

export function detectCurrency(zone, language) {
  // Browser language often defaults to en-US even when the device is in India.
  if (zone.startsWith('Australia/')) {
    return 'AUD'
  }
  for (const [code, names] of Object.entries(zones)) {
    if (names.includes(zone)) {
      return code
    }
  }
  const region = new Intl.Locale(language).region
  if (euroRegions.includes(region)) {
    return 'EUR'
  }
  return currencies.find(code => code.slice(0, 2) === region) || 'USD'
}

export const usd = { code: 'USD', rate: 1, locale: 'en-US' }

export function displayCurrency(code, quote) {
  if (!quote) {
    return usd
  }
  const locales = { CNY: 'zh-CN', JPY: 'ja-JP', EUR: 'en-IE' }
  const locale = locales[code] || 'en-' + code.slice(0, 2)
  return { code, locale, rate: quote.rate, date: quote.date }
}
