import parseFocus from '../../../server/shared/parseFocus.mjs'
import { buildReport } from '../../../server/shared/report.mjs'
import { budget, link } from '../../../server/shared/schemas.mjs'
import AppError from '../../../server/shared/AppError.mjs'
import { sampleData } from './sampleData'
import { sampleMembers } from './sampleMembers'

export default function createPreview(workspace, user) {
  const sample = sampleData(workspace.currency)
  let imports = [sample.file]
  let budgets = sample.budgets
  let history = {
    repo: 'example/cloud-platform',
    syncedAt: sample.file.createdAt,
    deployments: sample.deployments,
  }

  function getReport(id, filters = {}) {
    const charges = imports.flatMap(item => item.charges)
    return buildReport(charges, filters, budgets, history)
  }

  function listImports() {
    return imports
  }

  async function uploadCsv(id, file, uploadedBy = user.name) {
    if (!file.name.toLowerCase().endsWith('.csv') || file.size >= 5 * 1024 * 1024) {
      throw new AppError(400, 'Choose a .csv file under 5 MB.')
    }
    const bytes = await file.arrayBuffer()
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    const fileId = Array.from(new Uint8Array(digest)).join('-')
    if (imports.some(item => item.id === fileId)) {
      throw new AppError(409, 'This CSV has already been imported into the preview.')
    }
    const parsed = parseFocus(bytes, workspace.currency)
    imports = [{
      ...parsed, id: fileId, filename: file.name, uploadedBy,
      currency: workspace.currency, createdAt: new Date().toISOString(),
    }, ...imports]
  }

  function deleteImport(id, fileId) {
    imports = imports.filter(item => item.id !== fileId)
  }

  function saveBudget(id, budgetId, fields) {
    const values = budget.parse(fields)
    const other = budgets.filter(item => item.id !== budgetId)
    if (other.some(item => item.month === values.month && item.service === values.service)) {
      throw new AppError(409, 'A budget already exists for that month and scope.')
    }
    budgets = [...other, { ...values, id: budgetId || crypto.randomUUID() }]
    budgets.sort((a, b) => b.month.localeCompare(a.month) || a.service.localeCompare(b.service))
  }

  function deleteBudget(id, budgetId) {
    budgets = budgets.filter(item => item.id !== budgetId)
  }

  function getDeployments() {
    return history
  }

  function linkRepo(id, input) {
    const { repo } = link.parse({ repo: input })
    history = { repo, syncedAt: new Date().toISOString(), deployments: sample.deployments }
  }

  function syncRepo() {
    const time = new Date().toISOString()
    const sha = crypto.randomUUID().slice(0, 8)
    const release = {
      githubId: sha, sha, environment: 'production', actor: 'alex', ref: 'main',
      createdAt: time, succeededAt: time, state: 'success', simulated: true,
    }
    history = {
      ...history, syncedAt: time,
      deployments: [release, ...history.deployments].slice(0, 200),
    }
  }

  function unlinkRepo() {
    history = { repo: null, syncedAt: null, deployments: [] }
  }

  // Each preview owns its data. Never fall back to a live API for a missing operation.
  return {
    workspaceId: workspace.id,
    members: sampleMembers,
    api: {
      getReport, listImports, uploadCsv, deleteImport, saveBudget, deleteBudget,
      getDeployments, linkRepo, syncRepo, unlinkRepo,
    },
  }
}
