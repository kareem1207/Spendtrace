import client from './client'

export async function listWorkspaces() {
  const response = await client.get('/workspaces')
  return response.data.workspaces
}

export async function createWorkspace(name) {
  const response = await client.post('/workspaces', { name })
  return response.data.workspace
}

export async function getWorkspace(id) {
  const response = await client.get('/workspaces/' + id)
  return response.data.workspace
}

export async function addMember(id, email, role) {
  await client.post(`/workspaces/${id}/members`, { email, role })
}

export async function changeRole(id, userId, role) {
  await client.patch(`/workspaces/${id}/members/${userId}`, { role })
}

export async function removeMember(id, userId) {
  await client.delete(`/workspaces/${id}/members/${userId}`)
}
