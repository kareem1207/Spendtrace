const paths = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 018 0v3 M12 15v2',
  user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0 M4 21v-2a6 6 0 016-6h4a6 6 0 016 6v2',
  eye: 'M2 12Q12 -3 22 12 12 27 2 12z M15 12a3 3 0 11-6 0 3 3 0 016 0',
  hidden: 'M3 3l18 18 M9 5q7-2 13 7l-3 4 M5 8l-3 4q6 9 13 7',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  workspaces: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 11-4 0 2 2 0 014 0 M17 17a2 2 0 11-4 0 2 2 0 014 0',
  logout: 'M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5',
  plus: 'M5 12h14 M12 5v14',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
  budget: 'M3 6h17v14H3z M3 6l13-4v4 M20 11h-6v4h6',
  branch: 'M6 3v12 M9 18a3 3 0 11-6 0 3 3 0 016 0 M21 6a3 3 0 11-6 0 3 3 0 016 0 M18 9q0 8-9 9',
}

export default function Icon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
