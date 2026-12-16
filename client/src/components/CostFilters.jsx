const dimensions = ['service', 'provider', 'region', 'account']

export default function CostFilters({ options, busy, onApply }) {
  function apply(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const end = event.currentTarget.elements.end
    if (end.value && fields.get('start') > end.value) {
      end.setCustomValidity('Choose an end date on or after the start date.')
      end.reportValidity()
      return
    }
    const filters = {}
    for (const [key, value] of fields) {
      if (value) {
        filters[key] = value
      }
    }
    onApply(filters)
  }

  return (
    <form className="filters" onSubmit={apply}
      onChange={event => event.currentTarget.elements.end.setCustomValidity('')}
      onReset={event => {
        event.currentTarget.elements.end.setCustomValidity('')
        onApply({})
      }}>
      <div className="form-grid">
        <label>Start date<input type="date" name="start" /></label>
        <label>End date<input type="date" name="end" /></label>
        {dimensions.map(key => (
          <label key={key}>
            {key[0].toUpperCase() + key.slice(1)}
            <select name={key} aria-label={key[0].toUpperCase() + key.slice(1)}>
              <option value="">All</option>
              {options[key].map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="actions">
        <button disabled={busy}>Apply filters</button>
        <button type="reset" disabled={busy} className="secondary">Reset</button>
      </div>
    </form>
  )
}
