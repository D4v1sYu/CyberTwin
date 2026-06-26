import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/composables/useApi'

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/LoginView.vue'), meta: { public: true } },
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', name: 'Dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: 'Tableau de bord' } },
  { path: '/company', name: 'Company', component: () => import('@/views/CompanyView.vue'), meta: { title: 'Entreprise' } },
  { path: '/companies', name: 'Companies', component: () => import('@/views/CompaniesView.vue'), meta: { title: 'Gestion multi-entreprises' } },
  { path: '/assets', name: 'Assets', component: () => import('@/views/AssetsView.vue'), meta: { title: 'Actifs' } },
  { path: '/assets/:id', name: 'AssetDetail', component: () => import('@/views/AssetDetailView.vue'), meta: { title: 'Détail actif' } },
  { path: '/vulnerabilities', name: 'Vulnerabilities', component: () => import('@/views/VulnerabilitiesView.vue'), meta: { title: 'Vulnérabilités' } },
  { path: '/risk', name: 'Risk', component: () => import('@/views/RiskView.vue'), meta: { title: 'Analyse de risque' } },
  { path: '/network', name: 'Network', component: () => import('@/views/NetworkView.vue'), meta: { title: 'Cartographie réseau' } },
  { path: '/kanban', name: 'Kanban', component: () => import('@/views/Kanbanview.vue'), meta: { title: 'Plan de remédiation' } },
  { path: '/compare', name: 'Compare', component: () => import('@/views/CompareView.vue'), meta: { title: 'Comparaison' } },
  { path: '/history', name: 'History', component: () => import('@/views/HistoryView.vue'), meta: { title: 'Historique des analyses' } },
  { path: '/report', name: 'Report', component: () => import('@/views/ReportView.vue'), meta: { title: 'Rapport' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  document.title = `${to.meta.title || 'CyberTwin'} — CyberTwin`
  if (!to.meta.public && !getToken()) return '/login'
})

export default router
