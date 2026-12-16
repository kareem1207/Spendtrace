export default function RoleSelect({ value, onChange, label, disabled }) {
  return (
    <select className="role-select" name="role" value={value}
      onChange={onChange} aria-label={label} disabled={disabled}>
      <option value="engineer">Engineer</option>
      <option value="finance">Finance</option>
      <option value="admin">Admin</option>
    </select>
  )
}
