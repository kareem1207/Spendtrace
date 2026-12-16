import { useEffect, useState } from 'react'
import client from '../api/client'
import { detectCurrency, displayCurrency } from '../currency'
import { useAuth } from './auth'
import { CurrencyContext } from './currency'

export default function CurrencyProvider({ preview, setPreview, children }) {
  const { user, saveCurrency } = useAuth()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [rates, setRates] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const automatic = detectCurrency(zone, navigator.language)
  const choice = preview?.displayCurrency ?? user.displayCurrency ?? 'auto'
  const requested = choice === 'auto' ? automatic : choice
  const currency = displayCurrency(requested, rates?.[requested])

  useEffect(() => {
    if (requested === 'USD') {
      return
    }
    let active = true
    let timer
    async function load() {
      let quotes = {}
      try {
        const response = await client.get('/rates', { timeout: 8000 })
        quotes = response.data.rates
      } catch {
        // Reports remain usable in their original USD amounts during an outage.
      }
      if (active) {
        setRates(quotes)
        timer = setTimeout(load, quotes[requested] ? 3600000 : 60000)
      }
    }
    load()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [requested, attempt])

  function retry() {
    setRates(null)
    setAttempt(value => value + 1)
  }

  async function choose(displayCurrency) {
    setError('')
    if (preview) {
      setPreview({ ...preview, displayCurrency })
      return
    }
    setSaving(true)
    try {
      await saveCurrency(displayCurrency)
    } catch {
      setError('Could not save your display currency. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const loading = requested !== 'USD' && !rates
  const value = { currency, choice, automatic, requested, choose, saving, error, loading, retry }
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}
