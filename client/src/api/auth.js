import client from './client'

export async function register(fields) {
  const response = await client.post('/auth/register', fields)
  return response.data
}

export async function login(fields) {
  const response = await client.post('/auth/login', fields)
  return response.data
}

export async function me() {
  const response = await client.get('/auth/me')
  return response.data.user
}

export async function updateCurrency(displayCurrency) {
  await client.patch('/auth/currency', { displayCurrency })
}

export async function updateName(name) {
  await client.patch('/auth/me', { name })
}
