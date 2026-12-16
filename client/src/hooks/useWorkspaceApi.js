import { useOutletContext } from 'react-router-dom'
import * as billing from '../api/billing'
import * as github from '../api/github'

const live = { ...billing, ...github }

export default function useWorkspaceApi() {
  const { preview } = useOutletContext()
  if (!preview) {
    return live
  }
  return {
    ...preview.api,
    uploadCsv: (id, file) => preview.api.uploadCsv(id, file, preview.name),
  }
}
