import client from './client'

export async function getDeployments(id) {
  const response = await client.get(`/workspaces/${id}/github`)
  return response.data
}

export async function linkRepo(id, repo, token) {
  await client.put(`/workspaces/${id}/github`, { repo, token })
}

export async function syncRepo(id, token) {
  await client.post(`/workspaces/${id}/github/sync`, { token })
}

export async function unlinkRepo(id) {
  await client.delete(`/workspaces/${id}/github`)
}
