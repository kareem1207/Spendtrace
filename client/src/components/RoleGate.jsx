import { useWorkspaces } from '../context/workspaces'

// The API checks permissions again for every change.
export default function RoleGate({ role, children }) {
  const { workspace } = useWorkspaces()
  if (workspace?.role !== role) {
    return null
  }
  return children
}
