import { useOutletContext } from 'react-router-dom'
import * as billing from '../api/billing'
import * as github from '../api/github'

const live = { ...billing, ...github }

export default function useWorkspaceApi() {
  const { preview } = useOutletContext()
  return preview ? preview.api : live
}
