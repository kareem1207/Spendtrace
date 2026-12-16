export default function LoadState({ error, retry }) {
  if (!error) {
    return <p role="status">Loading…</p>
  }
  return (
    <div className="panel">
      <p role="alert" className="error">{error}</p>
      <button onClick={retry}>Try again</button>
    </div>
  )
}
