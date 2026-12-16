export function money(value, currency) {
  const format = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: value !== 0 && Math.abs(value) < 0.01 ? 6 : 2,
  })
  return format.format(value)
}

export function utcTime(value) {
  return new Date(value).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
}

export function monthLabel(month) {
  return new Date(month + '-01').toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  })
}
