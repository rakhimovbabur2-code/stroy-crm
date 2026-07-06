import {
  MOCK_USERS, MOCK_CREDENTIALS, MOCK_PROJECTS, MOCK_MATERIALS,
  MOCK_BALANCE, MOCK_SUPPLIERS, MOCK_MOVEMENTS, MOCK_REPORTS,
  MOCK_PURCHASES, MOCK_DOCUMENTS, MOCK_CASHFLOWS, MOCK_DASHBOARD
} from './mockData'

const delay = (ms = 200) => new Promise(r => setTimeout(r, ms))
const id = () => Math.random().toString(36).slice(2)

let projects = JSON.parse(JSON.stringify(MOCK_PROJECTS))
let users = JSON.parse(JSON.stringify(MOCK_USERS))
let credentials = { ...MOCK_CREDENTIALS }
let materials = JSON.parse(JSON.stringify(MOCK_MATERIALS))
let balance = JSON.parse(JSON.stringify(MOCK_BALANCE))
let suppliers = JSON.parse(JSON.stringify(MOCK_SUPPLIERS))
let movements = JSON.parse(JSON.stringify(MOCK_MOVEMENTS))
let reports = JSON.parse(JSON.stringify(MOCK_REPORTS))
let purchases = JSON.parse(JSON.stringify(MOCK_PURCHASES))
let documents = JSON.parse(JSON.stringify(MOCK_DOCUMENTS))
let cashflows = JSON.parse(JSON.stringify(MOCK_CASHFLOWS))

function calcCashflowStats(flows) {
  const income = flows.filter(f => f.type === 'INCOME').reduce((s, f) => s + f.amount, 0)
  const expense = flows.filter(f => f.type === 'EXPENSE').reduce((s, f) => s + f.amount, 0)
  let running = 0
  const withRunning = flows.map(f => {
    running += f.type === 'INCOME' ? f.amount : -f.amount
    return { ...f, running }
  })
  return { flows: withRunning, income, expense, balance: income - expense }
}

function getDashboard() {
  const byStatus = { ACTIVE: 0, PAUSED: 0, COMPLETED: 0, CANCELLED: 0 }
  projects.forEach(p => { if (byStatus[p.status] !== undefined) byStatus[p.status]++ })
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0)
  const totalCost = projects.reduce((s, p) => s + p.actualCost, 0)
  const allTasks = projects.flatMap(p => p.tasks || [])
  const taskStats = {
    total: allTasks.length,
    done: allTasks.filter(t => t.status === 'DONE').length,
    inProgress: allTasks.filter(t => t.status === 'IN_PROGRESS').length,
    todo: allTasks.filter(t => t.status === 'TODO').length,
    blocked: allTasks.filter(t => t.status === 'BLOCKED').length,
  }
  const stockAlerts = balance.filter(b => b.balance <= 15)
  const projectsSummary = projects.map(p => {
    const tasks = p.tasks || []
    const done = tasks.filter(t => t.status === 'DONE').length
    const progress = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0
    const pFlows = cashflows[p.id] || []
    const income = pFlows.filter(f => f.type === 'INCOME').reduce((s, f) => s + f.amount, 0)
    const expense = pFlows.filter(f => f.type === 'EXPENSE').reduce((s, f) => s + f.amount, 0)
    return { id: p.id, name: p.name, status: p.status, progress, budget: p.budget, actualCost: p.actualCost, income, expense, balance: income - expense, reportsCount: (reports[p.id] || []).length }
  })
  return { byStatus, totalBudget, totalCost, taskStats, stockAlerts, projectsSummary }
}

export const mockApi = {
  async post(url, data) {
    await delay()

    if (url === '/auth/login') {
      const { email, password } = data
      if (credentials[email] && credentials[email] === password) {
        const user = users.find(u => u.email === email)
        return { data: { user, token: 'mock-token-' + id() } }
      }
      throw { response: { data: { error: 'Неверный email или пароль' } } }
    }

    if (url === '/auth/register') {
      const exists = users.find(u => u.email === data.email)
      if (exists) throw { response: { data: { error: 'Email уже используется' } } }
      const { password, ...rest } = data
      const newUser = { id: 'u' + id(), ...rest }
      users.push(newUser)
      credentials[data.email] = password
      return { data: { user: newUser, token: 'mock-token-' + id() } }
    }

    if (url === '/projects') {
      const proj = {
        id: 'p' + id(),
        ...data,
        actualCost: 0,
        status: 'ACTIVE',
        budget: parseFloat(data.budget) || 0,
        manager: users.find(u => u.id === data.managerId) || null,
        foreman: users.find(u => u.id === data.foremanId) || null,
        tasks: [],
        documents: [],
        _count: { tasks: 0, documents: 0 },
      }
      projects.unshift(proj)
      reports[proj.id] = []
      purchases[proj.id] = []
      documents[proj.id] = []
      cashflows[proj.id] = []
      return { data: proj }
    }

    if (url === '/materials') {
      const mat = { id: 'm' + id(), ...data, prices: [] }
      materials.push(mat)
      balance.push({ materialId: mat.id, name: mat.name, unit: mat.unit, category: mat.category, balance: 0 })
      return { data: mat }
    }

    if (url === '/suppliers') {
      const sup = { id: 's' + id(), ...data }
      suppliers.push(sup)
      return { data: sup }
    }

    if (url === '/stock/movement') {
      const mat = materials.find(m => m.id === data.materialId)
      const mv = { id: 'mv' + id(), ...data, quantity: parseFloat(data.quantity), material: mat, createdAt: new Date().toISOString() }
      movements.unshift(mv)
      const b = balance.find(b => b.materialId === data.materialId)
      if (b) b.balance += data.type === 'IN' ? parseFloat(data.quantity) : -parseFloat(data.quantity)
      return { data: mv }
    }

    const projReportsMatch = url.match(/^\/projects\/([^/]+)\/reports$/)
    if (projReportsMatch) {
      const pid = projReportsMatch[1]
      const report = { id: 'r' + id(), projectId: pid, ...data, user: users[0], photos: [], timeEntries: [], date: data.date ? new Date(data.date).toISOString() : new Date().toISOString() }
      if (!reports[pid]) reports[pid] = []
      reports[pid].unshift(report)
      return { data: report }
    }

    const projTasksMatch = url.match(/^\/projects\/([^/]+)\/tasks$/)
    if (projTasksMatch) {
      const pid = projTasksMatch[1]
      const assignee = data.assigneeId ? users.find(u => u.id === data.assigneeId) : null
      const task = { id: 't' + id(), projectId: pid, ...data, status: 'TODO', progress: 0, children: [], plannedStart: data.plannedStart || null, plannedEnd: data.plannedEnd || null, assignee }
      const proj = projects.find(p => p.id === pid)
      if (proj) { proj.tasks.push(task); proj._count.tasks++ }
      return { data: task }
    }

    const projMembersMatch = url.match(/^\/projects\/([^/]+)\/members$/)
    if (projMembersMatch) {
      const pid = projMembersMatch[1]
      const proj = projects.find(p => p.id === pid)
      const user = users.find(u => u.id === data.userId)
      if (proj && user) {
        if (!proj.members) proj.members = []
        if (!proj.members.find(m => m.id === user.id)) proj.members.push(user)
      }
      return { data: proj }
    }

    const projDocsMatch = url.match(/^\/projects\/([^/]+)\/documents$/)
    if (projDocsMatch) {
      const pid = projDocsMatch[1]
      const doc = {
        id: 'd' + id(), projectId: pid,
        name: data instanceof FormData ? data.get('name') : data.name,
        filename: data instanceof FormData ? data.get('name') : data.name,
        url: '#', category: data instanceof FormData ? data.get('category') : (data.category || 'other'),
        version: 1, uploader: { name: users[0].name }, createdAt: new Date().toISOString()
      }
      if (!documents[pid]) documents[pid] = []
      documents[pid].unshift(doc)
      const proj = projects.find(p => p.id === pid)
      if (proj) proj._count.documents++
      return { data: doc }
    }

    const cashflowMatch = url.match(/^\/analytics\/cashflow\/([^/]+)$/)
    if (cashflowMatch) {
      const pid = cashflowMatch[1]
      if (!cashflows[pid]) cashflows[pid] = []
      const flow = { id: 'cf' + id(), ...data, amount: parseFloat(data.amount), date: data.date ? new Date(data.date).toISOString() : new Date().toISOString() }
      cashflows[pid].push(flow)
      return { data: flow }
    }

    const purchasesMatch = url.match(/^\/projects\/([^/]+)\/purchases$/)
    if (purchasesMatch) {
      const pid = purchasesMatch[1]
      const sup = suppliers.find(s => s.id === data.supplierId)
      const total = (data.items || []).reduce((s, i) => s + parseFloat(i.unitPrice) * parseFloat(i.quantity), 0)
      const pu = { id: 'pu' + id(), projectId: pid, supplier: sup, status: 'DRAFT', totalAmount: total, items: data.items || [], notes: data.notes, createdAt: new Date().toISOString() }
      if (!purchases[pid]) purchases[pid] = []
      purchases[pid].unshift(pu)
      return { data: pu }
    }

    return { data: {} }
  },

  async get(url) {
    await delay()

    if (url === '/auth/me') {
      const u = users[0]
      return { data: u }
    }
    if (url === '/users') return { data: users }
    if (url === '/projects') return { data: projects }
    if (url === '/materials') return { data: materials }
    if (url === '/suppliers') return { data: suppliers }
    if (url === '/stock/balance') return { data: balance }
    if (url === '/stock/movements') return { data: movements }
    if (url === '/analytics/dashboard') return { data: getDashboard() }

    const projMatch = url.match(/^\/projects\/([^/]+)$/)
    if (projMatch) {
      const proj = projects.find(p => p.id === projMatch[1])
      if (!proj) throw { response: { status: 404 } }
      return { data: { ...proj, members: proj.members || [] } }
    }

    const reportsMatch = url.match(/^\/projects\/([^/]+)\/reports$/)
    if (reportsMatch) return { data: reports[reportsMatch[1]] || [] }

    const purchasesMatch = url.match(/^\/projects\/([^/]+)\/purchases$/)
    if (purchasesMatch) return { data: purchases[purchasesMatch[1]] || [] }

    const docsMatch = url.match(/^\/projects\/([^/]+)\/documents$/)
    if (docsMatch) return { data: documents[docsMatch[1]] || [] }

    const cfMatch = url.match(/^\/analytics\/cashflow\/([^/]+)$/)
    if (cfMatch) {
      const flows = cashflows[cfMatch[1]] || []
      return { data: calcCashflowStats(flows) }
    }

    return { data: [] }
  },

  async put(url, data) {
    await delay()

    const userMatch = url.match(/^\/users\/([^/]+)$/)
    if (userMatch) {
      const idx = users.findIndex(u => u.id === userMatch[1])
      if (idx !== -1) { users[idx] = { ...users[idx], ...data }; return { data: users[idx] } }
    }

    const projMatch = url.match(/^\/projects\/([^/]+)$/)
    if (projMatch) {
      const idx = projects.findIndex(p => p.id === projMatch[1])
      if (idx !== -1) {
        projects[idx] = {
          ...projects[idx], ...data,
          manager: users.find(u => u.id === (data.managerId || projects[idx].managerId)) || projects[idx].manager,
          foreman: users.find(u => u.id === (data.foremanId || projects[idx].foremanId)) || projects[idx].foreman,
        }
        return { data: projects[idx] }
      }
    }

    const taskMatch = url.match(/^\/projects\/([^/]+)\/tasks\/([^/]+)$/)
    if (taskMatch) {
      const proj = projects.find(p => p.id === taskMatch[1])
      if (proj) {
        const tidx = proj.tasks.findIndex(t => t.id === taskMatch[2])
        if (tidx !== -1) { proj.tasks[tidx] = { ...proj.tasks[tidx], ...data }; return { data: proj.tasks[tidx] } }
      }
    }

    return { data: {} }
  },

  async delete(url) {
    await delay()

    const taskDelMatch = url.match(/^\/projects\/([^/]+)\/tasks\/([^/]+)$/)
    if (taskDelMatch) {
      const [, pid, tid] = taskDelMatch
      const proj = projects.find(p => p.id === pid)
      if (proj) {
        proj.tasks = proj.tasks.filter(t => t.id !== tid)
        proj._count.tasks = proj.tasks.length
      }
      return { data: { success: true } }
    }

    const projDelMatch = url.match(/^\/projects\/([^/]+)$/)
    if (projDelMatch) {
      projects = projects.filter(p => p.id !== projDelMatch[1])
      return { data: { success: true } }
    }

    const userDelMatch = url.match(/^\/users\/([^/]+)$/)
    if (userDelMatch) {
      users = users.filter(u => u.id !== userDelMatch[1])
      return { data: { success: true } }
    }

    return { data: { success: true } }
  }
}
