import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api, setToken, getToken } from '@/composables/useApi'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!user.value)

  async function login(username, password) {
    loading.value = true
    try {
      const res = await api.auth.login({ username, password })
      setToken(res.token)
      user.value = res.user
      return res.user
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await api.auth.logout().catch(() => {})
    setToken(null)
    user.value = null
  }

  async function restore() {
    if (!getToken()) return false
    try {
      user.value = await api.auth.me()
      return true
    } catch {
      setToken(null)
      return false
    }
  }

  return { user, loading, isAuthenticated, login, logout, restore }
})

export const useThemeStore = defineStore('theme', () => {
  const theme = ref(localStorage.getItem('ct_theme') || 'dark')

  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    localStorage.setItem('ct_theme', theme.value)
    document.documentElement.setAttribute('data-theme', theme.value)
  }

  function init() {
    document.documentElement.setAttribute('data-theme', theme.value)
  }

  return { theme, toggle, init }
})

export const useCompaniesStore = defineStore('companies', () => {
  const companies = ref([])
  const active = ref(null)
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try { companies.value = await api.companies.list() }
    finally { loading.value = false }
  }

  async function setActive(id) {
    active.value = companies.value.find(c => c.id === id) || null
  }

  async function create(data) {
    const c = await api.companies.create(data)
    companies.value.unshift(c)
    return c
  }

  async function update(id, data) {
    const c = await api.companies.update(id, data)
    const idx = companies.value.findIndex(x => x.id === id)
    if (idx !== -1) companies.value[idx] = c
    if (active.value?.id === id) active.value = c
    return c
  }

  async function remove(id) {
    await api.companies.delete(id)
    companies.value = companies.value.filter(c => c.id !== id)
    if (active.value?.id === id) active.value = companies.value[0] || null
  }

  return { companies, active, loading, fetchAll, setActive, create, update, remove }
})

export const useAssetsStore = defineStore('assets', () => {
  const assets = ref([])
  const loading = ref(false)

  const byType = computed(() => {
    const map = {}
    assets.value.forEach(a => { map[a.type] = (map[a.type] || 0) + 1 })
    return map
  })

  async function fetchAll(params) {
    loading.value = true
    try { assets.value = await api.assets.list(params) }
    finally { loading.value = false }
  }

  async function create(data) { const a = await api.assets.create(data); assets.value.unshift(a); return a }
  async function update(id, data) { const a = await api.assets.update(id, data); const i = assets.value.findIndex(x => x.id === id); if (i !== -1) assets.value[i] = a; return a }
  async function remove(id) { await api.assets.delete(id); assets.value = assets.value.filter(a => a.id !== id) }

  return { assets, loading, byType, fetchAll, create, update, remove }
})

export const useVulnerabilitiesStore = defineStore('vulnerabilities', () => {
  const vulnerabilities = ref([])
  const loading = ref(false)

  const bySeverity = computed(() => {
    const map = { critical: 0, high: 0, medium: 0, low: 0 }
    vulnerabilities.value.filter(v => v.status !== 'resolved').forEach(v => { if (map[v.severity] !== undefined) map[v.severity]++ })
    return map
  })
  const openCount = computed(() => vulnerabilities.value.filter(v => v.status !== 'resolved').length)

  async function fetchAll(params) {
    loading.value = true
    try { vulnerabilities.value = await api.vulnerabilities.list(params) }
    finally { loading.value = false }
  }

  async function create(data) { const v = await api.vulnerabilities.create(data); vulnerabilities.value.unshift(v); return v }
  async function update(id, data) { const v = await api.vulnerabilities.update(id, data); const i = vulnerabilities.value.findIndex(x => x.id === id); if (i !== -1) vulnerabilities.value[i] = v; return v }
  async function remove(id) { await api.vulnerabilities.delete(id); vulnerabilities.value = vulnerabilities.value.filter(v => v.id !== id) }

  return { vulnerabilities, loading, bySeverity, openCount, fetchAll, create, update, remove }
})

export const useRiskStore = defineStore('risk', () => {
  const result = ref(null)
  const history = ref([])
  const loading = ref(false)

  async function calculate(companyId) {
    loading.value = true
    try {
      result.value = await api.risk.calculate({ companyId })
      await fetchHistory(companyId)
    } finally { loading.value = false }
  }

  async function fetchHistory(companyId) {
    history.value = await api.risk.history(companyId)
  }

  function clear() { result.value = null; history.value = [] }

  return { result, history, loading, calculate, fetchHistory, clear }
})

export const useStatsStore = defineStore('stats', () => {
  const stats = ref(null)
  const loading = ref(false)

  async function fetch(companyId) {
    loading.value = true
    try { stats.value = await api.stats.get(companyId) }
    finally { loading.value = false }
  }

  return { stats, loading, fetch }
})

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([])
  const loading = ref(false)

  const unread = computed(() => notifications.value.filter(n => !n.read).length)

  async function fetchAll() {
    loading.value = true
    try { notifications.value = await api.notifications.list() }
    finally { loading.value = false }
  }

  async function markRead(id) {
    await api.notifications.read(id)
    const n = notifications.value.find(x => x.id === id)
    if (n) n.read = true
  }

  async function markAllRead() {
    await api.notifications.readAll()
    notifications.value.forEach(n => { n.read = true })
  }

  return { notifications, loading, unread, fetchAll, markRead, markAllRead }
})
