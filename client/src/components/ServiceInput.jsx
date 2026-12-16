import { useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

// Budgets can target a future service, so typing a new name must remain possible.
export default function ServiceInput({ services, defaultValue }) {
  const input = useRef(null)
  const [query, setQuery] = useState(null)
  const [active, setActive] = useState(-1)
  const matches = query === null ? [] : services.filter(name =>
    name.toLowerCase().includes(query.toLowerCase())
  )
  const open = matches.length > 0

  function search(value) {
    setQuery(value)
    setActive(-1)
  }

  function choose(name) {
    input.current.value = name
    search(null)
  }

  function handleKey(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      search(null)
    }
    if (event.key === 'Enter' && matches[active]) {
      event.preventDefault()
      choose(matches[active])
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return
    }
    event.preventDefault()
    if (!open) {
      search('')
      return
    }
    const next = event.key === 'ArrowDown' ? active + 1 : active - 1
    const index = next < 0 ? matches.length - 1 : next % matches.length
    setActive(index)
    document.getElementById('service-' + index).scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="service-input">
      <label htmlFor="budget-service">Service</label>
      <input ref={input} id="budget-service" name="service" role="combobox"
        aria-expanded={open} aria-controls={open ? 'service-options' : undefined}
        aria-activedescendant={active >= 0 ? 'service-' + active : undefined}
        aria-autocomplete="list" autoComplete="off" placeholder="Entire workspace"
        defaultValue={defaultValue} maxLength={250}
        onFocus={() => search('')} onClick={() => search('')}
        onChange={event => search(event.target.value)} onBlur={() => search(null)}
        onKeyDown={handleKey} />
      {services.length > 0 && <ChevronDown aria-hidden="true" size={17} />}
      {open && (
        <ul id="service-options" aria-label="Services" role="listbox">
          {matches.map((name, index) => (
            <li key={name} id={'service-' + index} role="option" aria-selected={index === active}
              onMouseDown={event => event.preventDefault()} onClick={() => choose(name)}>
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
