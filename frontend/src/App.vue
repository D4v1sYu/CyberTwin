<template>
  <div class="app-shell">
    <template v-if="isAuthenticated">
      <aside class="sidebar">
        <div class="sidebar-logo">
          <div class="logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z" fill="var(--accent)"/>
              <path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="logo-text">
            <span class="logo-name">CyberTwin</span>
            <span class="logo-version">v3.0</span>
          </div>
        </div>

            <div class="company-switcher" v-if="activeCompany" @click="showCS = !showCS">
              <div class="cs-avatar">{{ avatarChar(activeCompany?.name) }}</div>
          <div class="cs-info">
            <div class="cs-name">{{ activeCompany.name }}</div>
            <div class="cs-sector">{{ activeCompany.sector }}</div>
          </div>
          <svg class="cs-chevron" :class="{ rotated: showCS }" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </div>

        <transition name="slide-up">
          <div v-if="showCS" class="company-dropdown card">
            <div class="cd-header">
              <span class="cd-title">Changer d'entreprise</span>
              <router-link v-if="user?.role === 'admin'" to="/companies" class="cd-manage" @click="showCS = false">Gérer</router-link>
            </div>
            <div v-for="c in companies" :key="c.id" class="cd-item" :class="{ active: c.id === activeCompany?.id }" @click="switchCompany(c)">
              <div class="cd-item-avatar">{{ avatarChar(c.name) }}</div>
              <div class="cd-item-info">
                <div class="cd-item-name">{{ c.name }}</div>
                <div class="cd-item-sector">{{ c.sector }}</div>
              </div>
              <svg v-if="c.id === activeCompany?.id" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
          </div>
        </transition>

        <nav class="sidebar-nav">
          <div class="nav-section-label">Vue d'ensemble</div>
          <router-link v-for="item in navMain" :key="item.path" :to="item.path" class="nav-item" :class="{ active: isActive(item.path) }" @click="showCS = false">
            <span class="nav-icon" v-html="item.icon"></span>
            <span class="nav-label">{{ item.label }}</span>
            <span v-if="item.badge" class="nav-badge" :class="`nav-badge-${item.badgeType}`">{{ item.badge }}</span>
          </router-link>

          <div class="nav-section-label" style="margin-top:10px">Sécurité avancée</div>
          <router-link v-for="item in navAdvanced" :key="item.path" :to="item.path" class="nav-item" :class="{ active: isActive(item.path) }" @click="showCS = false">
            <span class="nav-icon" v-html="item.icon"></span>
            <span class="nav-label">{{ item.label }}</span>
            <span v-if="item.badge" class="nav-badge" :class="`nav-badge-${item.badgeType}`">{{ item.badge }}</span>
          </router-link>

          <div class="nav-section-label" style="margin-top:10px">Livrables</div>
          <router-link v-for="item in navOutput" :key="item.path" :to="item.path" class="nav-item" :class="{ active: isActive(item.path) }" @click="showCS = false">
            <span class="nav-icon" v-html="item.icon"></span>
            <span class="nav-label">{{ item.label }}</span>
          </router-link>
        </nav>

        <div class="sidebar-bottom">
          <button class="theme-toggle" @click="themeStore.toggle()">
            <div class="theme-track" :class="{ light: themeStore.theme === 'light' }">
              <div class="theme-thumb">
                <svg v-if="themeStore.theme === 'dark'" width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
                <svg v-else width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>
              </div>
            </div>
            <span class="theme-label">{{ themeStore.theme === 'dark' ? 'Mode sombre' : 'Mode clair' }}</span>
          </button>
          <div class="user-row">
            <div class="user-avatar">{{ stripEmoji(user?.avatar) || '?' }}</div>
            <div class="user-info">
              <div class="user-name">{{ user?.name }}</div>
              <div class="user-role">{{ user?.role === 'admin' ? 'Administrateur' : 'Analyste' }}</div>
            </div>
            <button class="btn btn-ghost btn-icon btn-sm logout-btn" @click="handleLogout" title="Déconnexion">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-breadcrumb">
            <span class="breadcrumb-home">CyberTwin</span>
            <span class="breadcrumb-sep">/</span>
            <span class="breadcrumb-current">{{ currentTitle }}</span>
          </div>
          <div class="topbar-actions">
            <div class="risk-indicator" v-if="stats?.lastScore !== null && stats?.lastScore !== undefined">
              <div class="risk-dot" :class="`risk-dot-${stats.lastLevel}`"></div>
              <span>Score&nbsp;<strong>{{ stats.lastScore }}</strong>/100</span>
            </div>
            <button class="topbar-icon-btn" @click="toggleNotif" title="Notifications">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              <span v-if="notifStore.unread > 0" class="notif-badge">{{ notifStore.unread > 9 ? '9+' : notifStore.unread }}</span>
            </button>
            <button class="btn btn-primary btn-sm" @click="runAnalysis" :disabled="analyzing">
              <svg v-if="analyzing" class="spinner" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              <svg v-else width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              {{ analyzing ? 'Analyse…' : 'Analyser' }}
            </button>
          </div>
        </header>

        <main class="content">
          <router-view v-slot="{ Component }">
            <transition name="page" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </main>
      </div>

      <transition name="fade">
        <div v-if="showNotif" class="notif-overlay" @click.self="showNotif = false">
          <div class="notif-panel card">
            <div class="notif-header">
              <h3>Notifications</h3>
              <div style="display:flex;gap:4px;align-items:center">
                <button v-if="notifStore.unread > 0" class="btn btn-ghost btn-sm" @click="notifStore.markAllRead()">Tout lire</button>
                <button class="btn btn-ghost btn-icon btn-sm" @click="showNotif = false">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
            <div class="notif-list" v-if="notifStore.notifications.length">
              <div v-for="n in notifStore.notifications" :key="n.id" class="notif-item" :class="{ unread: !n.read }" @click="notifStore.markRead(n.id)">
                <div class="notif-dot" :class="`notif-dot-${n.type}`"></div>
                <div class="notif-body">
                  <div class="notif-title">{{ n.title }}</div>
                  <div class="notif-msg">{{ n.message }}</div>
                  <div class="notif-time">{{ timeAgo(n.createdAt) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="empty-state" style="padding:32px"><div class="empty-state-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg></div><h3>Aucune notification</h3></div>
          </div>
        </div>
      </transition>
    </template>

    <template v-else>
      <router-view />
    </template>

    <transition name="slide-up">
      <div v-if="toast" class="toast" :class="`toast-${toast.type}`">
        <span class="toast-dot"></span>{{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup>import { ref, computed, onMounted, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore, useThemeStore, useCompaniesStore, useStatsStore, useRiskStore, useNotificationsStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const companiesStore = useCompaniesStore()
const statsStore = useStatsStore()
const riskStore = useRiskStore()
const notifStore = useNotificationsStore()

const analyzing = ref(false)
const toast = ref(null)
const showCS = ref(false)
const showNotif = ref(false)

const isAuthenticated = computed(() => authStore.isAuthenticated)
const user = computed(() => authStore.user)
const companies = computed(() => companiesStore.companies)
const activeCompany = computed(() => companiesStore.active)
const stats = computed(() => statsStore.stats)

const navMain = computed(() => [
  { path: '/dashboard', label: 'Tableau de bord', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>` },
  { path: '/company', label: 'Entreprise', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>` },
  { path: '/assets', label: 'Actifs', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`, badge: stats.value?.assetsTotal || null, badgeType: 'neutral' },
  { path: '/vulnerabilities', label: 'Vulnérabilités', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`, badge: stats.value?.openVulnerabilities || null, badgeType: stats.value?.openVulnerabilities > 0 ? 'danger' : 'neutral' },
  { path: '/risk', label: 'Risque cyber', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>` }
])

const navAdvanced = computed(() => [
  { path: '/network', label: 'Cartographie réseau', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><line x1="12" y1="8" x2="5" y2="16"/><line x1="12" y1="8" x2="19" y2="16"/></svg>` },
  { path: '/kanban', label: 'Plan de remédiation', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>` },
  { path: '/compare', label: 'Comparaison', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>` }
])

const navOutput = [
  { path: '/history', label: 'Historique', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>` },
  { path: '/report', label: 'Rapport', icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>` }
]

const currentTitle = computed(() => {
  const all = [...navMain.value, ...navAdvanced.value, ...navOutput]
  return all.find(i => i.path === route.path)?.label || route.meta?.title || ''
})
function isActive(p) { return p === '/dashboard' ? route.path === p : route.path.startsWith(p) }
function toggleNotif() { showNotif.value = !showNotif.value; if (showNotif.value) notifStore.fetchAll() }
function timeAgo(d) { const m = Math.floor((Date.now() - new Date(d)) / 60000); if (m < 1) return 'À l\'instant'; if (m < 60) return `Il y a ${m} min`; const h = Math.floor(m / 60); if (h < 24) return `Il y a ${h}h`; return new Date(d).toLocaleDateString('fr-FR') }

async function switchCompany(c) {
  companiesStore.setActive(c.id); showCS.value = false; riskStore.clear()
  await Promise.all([statsStore.fetch(c.id), notifStore.fetchAll()])
  showToast(`Entreprise : ${c.name}`, 'info')
}

let toastTimer = null
function showToast(message, type = 'success') {
  clearTimeout(toastTimer); toast.value = { message, type }
  toastTimer = setTimeout(() => { toast.value = null }, 3500)
}
provide('showToast', showToast)
provide('activeCompany', activeCompany)

async function runAnalysis() {
  if (!activeCompany.value) return
  analyzing.value = true
  try {
    await riskStore.calculate(activeCompany.value.id)
    await statsStore.fetch(activeCompany.value.id)
    await notifStore.fetchAll()
    showToast('Analyse terminée avec succès', 'success')
  } catch { showToast('Erreur lors de l\'analyse', 'error') }
  finally { analyzing.value = false }
}

async function handleLogout() { await authStore.logout(); router.push('/login') }

onMounted(async () => {
  themeStore.init()
  const ok = await authStore.restore()
  if (!ok) return
  await companiesStore.fetchAll()
  const cid = user.value?.companyId
  const c = companies.value.find(x => x.id === cid) || companies.value[0]
  if (c) { companiesStore.setActive(c.id); await statsStore.fetch(c.id); await notifStore.fetchAll() }
})
import { stripEmoji } from '@/utils/stripEmoji'

function avatarChar(name) { const s = stripEmoji(name || ''); return s ? s[0] : '?' }
</script>

<style scoped>
.app-shell { display: flex; min-height: 100vh; }
.sidebar { width: var(--sidebar-width); min-height: 100vh; background: var(--bg-surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; position: fixed; left: 0; top: 0; bottom: 0; z-index: 100; overflow: visible; }
.sidebar-logo { display: flex; align-items: center; gap: 10px; padding: 16px; border-bottom: 1px solid var(--border); height: var(--topbar-height); flex-shrink: 0; }
.logo-icon { width: 34px; height: 34px; background: var(--accent-dim); border: 1px solid rgba(124,92,191,0.3); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.logo-text { display: flex; flex-direction: column; }
.logo-name { font-size: 14px; font-weight: 700; color: var(--text-primary); }
.logo-version { font-size: 10px; color: var(--text-muted); font-family: var(--font-mono); }
.company-switcher { display: flex; align-items: center; gap: 9px; padding: 9px 12px; margin: 10px 10px 0; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: var(--radius); cursor: pointer; transition: all var(--transition); position: relative; z-index: 10; flex-shrink: 0; }
.company-switcher:hover { border-color: var(--accent); background: var(--accent-dim); }
.cs-avatar { width: 28px; height: 28px; background: var(--accent); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #fff; flex-shrink: 0; }
.cs-info { flex: 1; min-width: 0; }
.cs-name { font-size: 12px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cs-sector { font-size: 10px; color: var(--text-muted); }
.cs-chevron { color: var(--text-muted); transition: transform var(--transition); flex-shrink: 0; }
.cs-chevron.rotated { transform: rotate(180deg); }
.company-dropdown { position: absolute; left: 10px; right: 10px; top: 130px; z-index: 200; padding: 8px; box-shadow: var(--shadow-lg); }
.cd-header { display: flex; align-items: center; justify-content: space-between; padding: 2px 6px 8px; border-bottom: 1px solid var(--border); margin-bottom: 4px; }
.cd-title { font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.cd-manage { font-size: 12px; color: var(--accent-bright); }
.cd-item { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: var(--radius); cursor: pointer; transition: background var(--transition); }
.cd-item:hover { background: var(--bg-hover); }
.cd-item.active { background: var(--accent-dim); }
.cd-item-avatar { width: 24px; height: 24px; background: var(--accent); border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
.cd-item-info { flex: 1; min-width: 0; }
.cd-item-name { font-size: 12px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cd-item-sector { font-size: 10px; color: var(--text-muted); }
.sidebar-nav { flex: 1; padding: 10px 10px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; margin-top: 4px; }
.nav-section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); padding: 0 8px; margin-bottom: 4px; margin-top: 2px; }
.nav-item { display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: var(--radius); color: var(--text-secondary); font-size: 12px; font-weight: 500; transition: all var(--transition); }
.nav-item:hover { background: var(--bg-hover); color: var(--text-primary); }
.nav-item.active { background: var(--accent-dim); color: var(--accent-bright); }
.nav-icon { opacity: 0.65; flex-shrink: 0; display: flex; align-items: center; transition: opacity var(--transition); }
.nav-item.active .nav-icon, .nav-item:hover .nav-icon { opacity: 1; }
.nav-label { flex: 1; }
.nav-badge { font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 100px; }
.nav-badge-neutral { background: var(--bg-active); color: var(--text-secondary); }
.nav-badge-danger { background: rgba(244,125,125,0.2); color: var(--red); }
.sidebar-bottom { padding: 10px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 6px; flex-shrink: 0; }
.theme-toggle { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border: none; background: none; border-radius: var(--radius); cursor: pointer; transition: background var(--transition); width: 100%; }
.theme-toggle:hover { background: var(--bg-elevated); }
.theme-track { width: 34px; height: 18px; background: var(--bg-active); border-radius: 9px; position: relative; transition: background 250ms ease; border: 1px solid var(--border-bright); flex-shrink: 0; }
.theme-track.light { background: var(--accent); border-color: var(--accent); }
.theme-thumb { position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--text-muted); display: flex; align-items: center; justify-content: center; transition: transform 250ms cubic-bezier(0.34,1.56,0.64,1), background 250ms ease; color: #fff; }
.theme-track.light .theme-thumb { transform: translateX(16px); background: #fff; color: var(--accent); }
.theme-label { font-size: 12px; color: var(--text-secondary); }
.user-row { display: flex; align-items: center; gap: 9px; padding: 4px 0; }
.user-avatar { width: 30px; height: 30px; background: var(--accent); border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
.user-info { flex: 1; min-width: 0; }
.user-name { font-size: 12px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-role { font-size: 10px; color: var(--text-muted); }
.logout-btn { color: var(--text-muted); }
.logout-btn:hover { color: var(--red) !important; background: rgba(244,125,125,0.1) !important; }
.main-area { margin-left: var(--sidebar-width); flex: 1; display: flex; flex-direction: column; min-height: 100vh; }
.topbar { height: var(--topbar-height); background: var(--bg-surface); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 28px; position: sticky; top: 0; z-index: 50; }
.topbar-breadcrumb { display: flex; align-items: center; gap: 8px; }
.breadcrumb-home { font-size: 12px; color: var(--text-muted); }
.breadcrumb-sep { color: var(--text-muted); font-size: 12px; }
.breadcrumb-current { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.topbar-actions { display: flex; align-items: center; gap: 10px; }
.risk-indicator { display: flex; align-items: center; gap: 7px; padding: 5px 12px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: 100px; font-size: 12px; color: var(--text-secondary); }
.risk-dot { width: 7px; height: 7px; border-radius: 50%; animation: pulse-glow 2s infinite; }
.risk-dot-critical { background: var(--red); box-shadow: 0 0 6px var(--red); }
.risk-dot-high { background: var(--orange); }
.risk-dot-medium { background: var(--yellow); }
.risk-dot-low { background: var(--green); }
.topbar-icon-btn { position: relative; width: 36px; height: 36px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; color: var(--text-secondary); cursor: pointer; transition: all var(--transition); }
.topbar-icon-btn:hover { border-color: var(--text-muted); color: var(--text-primary); }
.notif-badge { position: absolute; top: -5px; right: -5px; min-width: 16px; height: 16px; background: var(--red); color: #fff; border-radius: 8px; font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; padding: 0 3px; border: 2px solid var(--bg-surface); }
.content { flex: 1; padding: 28px; width: 100%; }
.notif-overlay { position: fixed; inset: 0; z-index: 500; display: flex; justify-content: flex-end; align-items: flex-start; padding-top: var(--topbar-height); }
.notif-panel { width: 360px; max-height: calc(100vh - 80px); overflow-y: auto; margin-right: 16px; margin-top: 8px; box-shadow: var(--shadow-lg); }
.notif-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 16px 12px; border-bottom: 1px solid var(--border); }
.notif-header h3 { font-size: 14px; font-weight: 600; }
.notif-item { display: flex; gap: 10px; padding: 12px 16px; cursor: pointer; transition: background var(--transition); border-bottom: 1px solid var(--border); }
.notif-item:last-child { border-bottom: none; }
.notif-item:hover { background: var(--bg-elevated); }
.notif-item.unread { background: var(--bg-elevated); }
.notif-item.unread .notif-title { font-weight: 600; }
.notif-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
.notif-dot-success { background: var(--green); }
.notif-dot-error { background: var(--red); }
.notif-dot-warning { background: var(--yellow); }
.notif-dot-info { background: var(--cyan); }
.notif-body { flex: 1; min-width: 0; }
.notif-title { font-size: 13px; color: var(--text-primary); margin-bottom: 2px; }
.notif-msg { font-size: 12px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.notif-time { font-size: 11px; color: var(--text-muted); margin-top: 4px; }
.toast { position: fixed; bottom: 24px; right: 24px; padding: 11px 18px; border-radius: var(--radius); font-size: 13px; font-weight: 500; z-index: 9999; box-shadow: var(--shadow-lg); border: 1px solid; display: flex; align-items: center; gap: 10px; }
.toast-success { background: rgba(35,209,139,0.12); color: var(--green); border-color: rgba(35,209,139,0.3); }
.toast-error { background: rgba(244,125,125,0.12); color: var(--red); border-color: rgba(244,125,125,0.3); }
.toast-info { background: var(--accent-dim); color: var(--accent-bright); border-color: rgba(124,92,191,0.4); }
.toast-warning { background: rgba(229,192,123,0.12); color: var(--yellow); border-color: rgba(229,192,123,0.3); }
.toast-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: currentColor; }
</style>