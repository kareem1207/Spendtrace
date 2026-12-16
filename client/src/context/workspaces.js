import { createContext, useContext } from 'react'

export const WorkspaceContext = createContext(null)

export function useWorkspaces() {
  return useContext(WorkspaceContext)
}
