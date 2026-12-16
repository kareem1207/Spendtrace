import client from './client'

function root(id) {
  return `/workspaces/${id}/billing`
}

export async function getReport(id, params) {
  const response = await client.get(root(id) + '/analytics', { params })
  return response.data
}

export async function listImports(id) {
  const response = await client.get(root(id) + '/imports')
  return response.data.imports
}

export async function uploadCsv(id, file) {
  const data = new FormData()
  data.append('file', file)
  await client.post(root(id) + '/imports', data)
}

export async function deleteImport(id, fileId) {
  await client.delete(root(id) + '/imports/' + fileId)
}

export async function saveBudget(id, budgetId, fields) {
  const path = root(id) + '/budgets'
  if (budgetId) {
    await client.put(path + '/' + budgetId, fields)
  } else {
    await client.post(path, fields)
  }
}

export async function deleteBudget(id, budgetId) {
  await client.delete(root(id) + '/budgets/' + budgetId)
}
