import { useOutletContext } from 'react-router-dom'
import SampleSpending from '../preview/SampleSpending'

export default function Dashboard() {
  const { preview } = useOutletContext()
  if (import.meta.env.DEV && preview) {
    return <SampleSpending />
  }

  return <p>Upload a billing CSV to get started</p>
}
