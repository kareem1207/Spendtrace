import { ChevronDown, Globe2 } from 'lucide-react'
import { currencies } from '../../../server/shared/currencies.mjs'
import { useCurrency } from '../context/currency'

const names = new Intl.DisplayNames('en', { type: 'currency' })

function symbol(code) {
  const format = new Intl.NumberFormat('en', {
    style: 'currency', currency: code, currencyDisplay: 'narrowSymbol',
  })
  const parts = format.formatToParts(0)
  return parts.find(part => part.type === 'currency').value
}

const options = currencies.map(code => ({ code, symbol: symbol(code), name: names.of(code) }))

export default function CurrencyPicker({ startingPreview }) {
  const { choice, automatic, requested, saving, choose } = useCurrency()
  return (
    <div className="currency-picker" title="Display currency">
      {choice === 'auto' && <Globe2 size={15} aria-hidden="true" />}
      {requested}
      <ChevronDown size={15} aria-hidden="true" />
      <select aria-label="Display currency" value={choice} disabled={saving || startingPreview}
        onChange={event => choose(event.target.value)}>
        <option value="auto" data-symbol={symbol(automatic)}>Automatic ({automatic})</option>
        {options.map(item => (
          <option value={item.code} key={item.code} data-symbol={item.symbol}>
            {item.code} · {item.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export function CurrencyNotice() {
  const { currency, requested, loading, retry, error } = useCurrency()
  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="rate-note" role="status">Loading {requested} rates. Showing USD for now.</p>}
      {!loading && requested !== currency.code && (
        <p className="rate-note" role="alert">
          {requested} rate unavailable. Showing USD. <button className="text-button" onClick={retry}>Retry</button>
        </p>
      )}
      {currency.date && (
        <p className="rate-note">
          Estimated · 1 USD ≈ {currency.rate} {currency.code} · Frankfurter, {currency.date}
        </p>
      )}
    </>
  )
}
