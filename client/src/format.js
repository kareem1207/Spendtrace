export function money(value, currency) {
  const amount = value * currency.rate
  const format = new Intl.NumberFormat(currency.locale, {
    style: 'currency',
    currency: currency.code,
    maximumFractionDigits: Math.abs(amount) < 1 ? 6 : undefined,
  })
  return format.format(amount)
}

export function utcTime(value) {
  return new Date(value).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
}

export function monthLabel(month) {
  return new Date(month + '-01').toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  })
}
