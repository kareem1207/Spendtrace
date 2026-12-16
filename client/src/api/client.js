import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

client.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

client.interceptors.response.use(
  response => response,
  error => {
    const token = localStorage.getItem('token')
    const header = error.config?.headers?.Authorization

    // A late response from an old session must not log out a new one.
    if (error.response?.status === 401 && token && header === 'Bearer ' + token) {
      localStorage.removeItem('token')
      window.dispatchEvent(new Event('session-expired'))
    }
    return Promise.reject(error)
  }
)

export function errorMessage(error) {
  if (error.issues?.length) {
    return error.issues[0].message
  }
  if (error.status && !error.response) {
    return error.message
  }
  const problem = error.response?.data?.error
  if (problem) {
    return problem.details?.[0]?.message || problem.message
  }
  return 'Could not reach Spendtrace. Check your connection and try again.'
}

export default client
