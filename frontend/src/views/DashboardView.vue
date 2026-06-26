<template>
  <div class="dashboard">
    <div class="page-header">
      <div>
        <h1 class="page-title">Tableau de bord</h1>
        <p class="page-subtitle">Posture de sécurité de <strong>{{ activeCompany?.name }}</strong></p>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card card" v-for="kpi in kpis" :key="kpi.label">
        <div class="kpi-top">
          <div class="kpi-icon" :class="`kpi-${kpi.color}`" v-html="kpi.icon"></div>
          <span v-if="kpi.alert" class="kpi-alert">!</span>
        </div>
        <div class="kpi-value">{{ kpi.value }}</div>
        <div class="kpi-label">{{ kpi.label }}</div>
      </div>
    </div>

    <div class="db-row">
      <div class="card card-p score-card">
        <div class="card-head">
          <h3 class="card-title">Lecture du risque global</h3>
          <span class="badge" :class="`badge-${riskResult?.level || 'medium'}`">{{ riskResult?.label || 'Non calculé' }}</span>
        </div>
        <div class="score-display">
          <div class="score-gauge">
            <svg viewBox="0 0 200 120" class="gauge-svg">
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#23d18b"/>
                  <stop offset="40%" stop-color="#e5c07b"/>
                  <stop offset="70%" stop-color="#e8823a"/>
                  <stop offset="100%" stop-color="#ef4444"/>
                </linearGradient>
              </defs>
              <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--bg-elevated)" stroke-width="16" stroke-linecap="round"/>
              <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#gaugeGrad)" stroke-width="16" stroke-linecap="round"
                :stroke-dasharray="`${gaugeLen * scoreRatio} ${gaugeLen}`"/>
              <circle :cx="needleX" :cy="needleY" r="6" fill="var(--text-primary)"/>
            </svg>
            <div class="gauge-score">
              <span class="gauge-value">{{ displayScore }}</span>
              <span class="gauge-unit">/100</span>
            </div>
          </div>
          <div class="score-legend">
            <div class="legend-item" v-for="l in scoreLegend" :key="l.label">
              <div class="legend-dot" :style="{ background: l.color }"></div>
              <span>{{ l.label }}</span>
              <span class="legend-range">{{ l.range }}</span>
            </div>
          </div>
        </div>
        <div v-if="!riskResult" class="score-hint">Lancez une analyse pour calculer le score</div>
      </div>

      <div class="card card-p">
        <div class="card-head">
          <h3 class="card-title">Répartition des actifs suivis</h3>
          <span class="card-sub">{{ stats?.assetsTotal || 0 }} au total</span>
        </div>
        <div class="breakdown-bars">
          <div v-for="(count, type) in assetsByType" :key="type" class="brow">
            <div class="brow-label">
              <span class="brow-icon" v-html="typeIcon(type)"></span>
              {{ typeLabel(type) }}
            </div>
            <div class="brow-bar-wrap">
              <div class="brow-bar"><div class="brow-fill" :style="{ width: `${(count / maxCount) * 100}%`, background: typeColor(type) }"></div></div>
              <span class="brow-count">{{ count }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="db-row">
      <div class="card card-p">
        <div class="card-head">
          <h3 class="card-title">Vulnérabilités par niveau</h3>
          <span class="card-sub">{{ stats?.openVulnerabilities || 0 }} ouvertes</span>
        </div>
        <div class="sev-bars">
          <div v-for="s in sevItems" :key="s.key" class="sev-row">
            <div class="sev-head">
              <div class="sev-dot-row"><div class="sev-dot" :style="{ background: s.color }"></div>{{ s.label }}</div>
              <span class="sev-count" :style="{ color: s.color }">{{ s.count }}</span>
            </div>
            <div class="sev-track"><div class="sev-fill" :style="{ width: `${maxSev > 0 ? (s.count / maxSev) * 100 : 0}%`, background: s.color }"></div></div>
          </div>
        </div>
      </div>

      <div class="card card-p">
        <div class="card-head">
          <h3 class="card-title">Historique des analyses</h3>
          <router-link to="/history" class="btn btn-ghost btn-sm">Voir tout</router-link>
        </div>
        <div v-if="history.length >= 2" class="history-chart">
          <canvas ref="histCanvas" height="150"></canvas>
        </div>
        <div v-else class="empty-state" style="padding:30px">
          <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="6" height="14" rx="1"/><rect x="9" y="8" width="6" height="9" rx="1"/><rect x="15" y="12" width="6" height="5" rx="1"/></svg></div>
          <h3>Pas encore de données</h3>
          <p>Lancez des analyses pour voir l'évolution</p>
        </div>
      </div>
    </div>

    <div class="card card-p top-vulns" v-if="topVulns.length">
      <div class="card-head">
        <h3 class="card-title">Vulnérabilités critiques à traiter</h3>
        <router-link to="/vulnerabilities" class="btn btn-ghost btn-sm">Voir toutes</router-link>
      </div>
      <div class="vuln-rows">
        <div v-for="v in topVulns" :key="v.id" class="vuln-row">
          <div class="vr-bar" :class="`vbar-${v.severity}`"></div>
          <div class="vr-info">
            <div class="vr-title">{{ v.title }}</div>
            <div class="vr-meta">
              <span v-if="v.asset" class="tag">{{ v.asset.name }}</span>
              <span v-if="v.cve" class="tag">{{ v.cve }}</span>
              <span class="vr-date">{{ fmtDate(v.discoveredAt) }}</span>
            </div>
          </div>
          <div class="vr-right">
            <span class="badge" :class="`badge-${v.severity}`">{{ sevLabel(v.severity) }}</span>
            <span v-if="v.cvss" class="cvss-tag">CVSS {{ v.cvss }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick, inject } from 'vue'
import { useAssetsStore, useVulnerabilitiesStore, useStatsStore, useRiskStore } from '@/stores'
import { api } from '@/composables/useApi'

const activeCompany = inject('activeCompany')
const assetsStore = useAssetsStore()
const vulnStore = useVulnerabilitiesStore()
const statsStore = useStatsStore()
const riskStore = useRiskStore()
const histCanvas = ref(null)
const history = ref([])
const displayScore = ref(0)
let animationTimer = null

const stats = computed(() => statsStore.stats)

const riskResult = computed(() => {
  if (riskStore.result) return riskStore.result
  if (stats.value?.lastScore !== null && stats.value?.lastScore !== undefined) {
    const labels = { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }
    return {
      score: stats.value.lastScore,
      level: stats.value.lastLevel,
      label: labels[stats.value.lastLevel] || 'Inconnu'
    }
  }
  return null
})

const gaugeLen = 251.3
const scoreRatio = computed(() => Math.min(1, (displayScore.value || 0) / 100))
const needleX = computed(() => 100 + 74 * Math.cos(Math.PI + Math.PI * scoreRatio.value))
const needleY = computed(() => 100 + 74 * Math.sin(Math.PI + Math.PI * scoreRatio.value))

const scoreLegend = [
  { label: 'Faible', range: '0–20', color: '#23d18b' },
  { label: 'Modéré', range: '20–45', color: '#e5c07b' },
  { label: 'Élevé', range: '45–70', color: '#e8823a' },
  { label: 'Critique', range: '70+', color: '#ef4444' }
]

const kpis = computed(() => [
  { label: 'Actifs suivis', value: stats.value?.assetsTotal ?? '—', color: 'cyan', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>` },
  { label: 'Vulnérabilités actives', value: stats.value?.openVulnerabilities ?? '—', color: 'red', alert: stats.value?.openVulnerabilities > 0, icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>` },
  { label: 'Alertes critiques', value: stats.value?.bySeverity?.critical ?? '—', color: 'orange', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>` },
  { label: 'Services publiés', value: activeCompany?.value?.exposedServices?.length ?? '—', color: 'purple', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10z"/></svg>` }
])

const assetsByType = computed(() => stats.value?.assetsByType || {})
const maxCount = computed(() => Math.max(...Object.values(assetsByType.value), 1))
const sevItems = computed(() => [
  { key: 'critical', label: 'Critique', color: '#ef4444', count: stats.value?.bySeverity?.critical || 0 },
  { key: 'high', label: 'Élevé', color: '#e8823a', count: stats.value?.bySeverity?.high || 0 },
  { key: 'medium', label: 'Moyen', color: '#e5c07b', count: stats.value?.bySeverity?.medium || 0 },
  { key: 'low', label: 'Faible', color: '#23d18b', count: stats.value?.bySeverity?.low || 0 }
])
const maxSev = computed(() => Math.max(...sevItems.value.map(s => s.count), 1))
const topVulns = computed(() => vulnStore.vulnerabilities.filter(v => v.status !== 'resolved' && (v.severity === 'critical' || v.severity === 'high')).slice(0, 4))

function typeLabel(t) { return { web_server: 'Serveur web', database: 'Base de données', workstation: 'Poste de travail', router: 'Routeur', firewall: 'Pare-feu', business_app: 'Application métier' }[t] || t }
function typeColor(t) { return { web_server: '#21d4fd', database: '#9b7ae0', workstation: '#23d18b', router: '#e5c07b', firewall: '#e8823a', business_app: '#f47d7d' }[t] || '#8b8fa8' }
function typeIcon(t) { const m = { web_server:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>`, database:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`, workstation:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`, router:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="9" width="20" height="10" rx="2"/><path d="M12 3v6"/></svg>`, firewall:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7z"/></svg>`, business_app:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>` }; return m[t] || '' }
function sevLabel(s) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[s] || s }
function fmtDate(d) { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) }

function animateScore(target) {
  if (target === undefined || target === null) return
  if (animationTimer) clearInterval(animationTimer)
  let cur = displayScore.value
  const step = Math.max(1, Math.ceil(Math.abs(target - cur) / 30))
  animationTimer = setInterval(() => {
    if (cur < target) cur = Math.min(cur + step, target)
    else cur = Math.max(cur - step, target)
    displayScore.value = cur
    if (cur === target) clearInterval(animationTimer)
  }, 25)
}

async function drawHistChart() {
  await nextTick()
  if (!histCanvas.value || history.value.length < 2) return
  const canvas = histCanvas.value
  const ctx = canvas.getContext('2d')
  const rect = canvas.parentElement.getBoundingClientRect()
  canvas.width = rect.width || 400; canvas.height = 150
  const data = [...history.value].reverse()
  const scores = data.map(h => h.score)
  const W = canvas.width, H = 150
  const pad = { top: 20, right: 20, bottom: 30, left: 36 }
  const iW = W - pad.left - pad.right, iH = H - pad.top - pad.bottom
  ctx.clearRect(0, 0, W, H)
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light'
  const gridC = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'
  const lblC = isDark ? 'rgba(139,143,168,0.8)' : 'rgba(74,78,106,0.7)'

  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (iH / 4) * i
    ctx.strokeStyle = gridC; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke()
    ctx.fillStyle = lblC; ctx.font = '10px Inter'; ctx.textAlign = 'right'
    ctx.fillText(Math.round(100 - (100 / 4) * i), pad.left - 5, y + 4)
  }
  const getX = i => pad.left + i * (iW / (data.length - 1))
  const getY = v => pad.top + iH * (1 - v / 100)
  const grd = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom)
  grd.addColorStop(0, 'rgba(124,92,191,0.25)'); grd.addColorStop(1, 'rgba(124,92,191,0)')
  ctx.beginPath(); ctx.moveTo(getX(0), H - pad.bottom)
  scores.forEach((s, i) => ctx.lineTo(getX(i), getY(s)))
  ctx.lineTo(getX(scores.length - 1), H - pad.bottom); ctx.closePath()
  ctx.fillStyle = grd; ctx.fill()
  ctx.beginPath(); ctx.strokeStyle = '#9b7ae0'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'
  scores.forEach((s, i) => { if (i === 0) ctx.moveTo(getX(i), getY(s)); else ctx.lineTo(getX(i), getY(s)) })
  ctx.stroke()
  const scoreColor = s => s >= 70 ? '#ef4444' : s >= 45 ? '#e8823a' : s >= 20 ? '#e5c07b' : '#23d18b'
  scores.forEach((s, i) => {
    ctx.beginPath(); ctx.arc(getX(i), getY(s), 4, 0, Math.PI * 2)
    ctx.fillStyle = scoreColor(s); ctx.fill()
    ctx.strokeStyle = isDark ? '#13141c' : '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
  })
  data.forEach((h, i) => {
    if (i % Math.ceil(data.length / 6) === 0 || data.length <= 6) {
      ctx.fillStyle = lblC; ctx.font = '10px Inter'; ctx.textAlign = 'center'
      const d = new Date(h.timestamp)
      ctx.fillText(`${d.getDate()}/${d.getMonth() + 1}`, getX(i), H - 6)
    }
  })
}

watch(() => riskResult.value?.score, (s) => { animateScore(s) }, { immediate: true })
watch(history, () => drawHistChart(), { flush: 'post' })

async function load() {
  if (!activeCompany?.value?.id) return
  const cid = activeCompany.value.id
  await Promise.all([assetsStore.fetchAll({ companyId: cid }), vulnStore.fetchAll({ companyId: cid }), statsStore.fetch(cid)])
  history.value = await api.risk.history(cid)
  drawHistChart()
}

watch(() => activeCompany?.value?.id, load, { immediate: true })
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 16px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
.kpi-card { padding: 18px 20px; transition: all var(--transition); }
.kpi-card:hover { transform: translateY(-1px); }
.kpi-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.kpi-icon { width: 36px; height: 36px; border-radius: var(--radius); display: flex; align-items: center; justify-content: center; }
.kpi-cyan { background: var(--cyan-dim); color: var(--cyan); border: 1px solid var(--cyan-border); }
.kpi-red { background: var(--red-dim); color: var(--red); border: 1px solid rgba(244,125,125,0.25); }
.kpi-orange { background: var(--orange-dim); color: var(--orange); border: 1px solid rgba(232,130,58,0.25); }
.kpi-purple { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
.kpi-alert { width: 18px; height: 18px; background: var(--red); color: #fff; border-radius: 50%; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.kpi-value { font-size: 28px; font-weight: 800; font-family: var(--font-mono); color: var(--text-primary); line-height: 1; margin-bottom: 4px; }
.kpi-label { font-size: 12px; color: var(--text-secondary); }

.db-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.card-title { font-size: 14px; font-weight: 600; }
.card-sub { font-size: 12px; color: var(--text-muted); }

.score-display { display: flex; align-items: center; gap: 24px; }
.score-gauge { position: relative; flex-shrink: 0; }
.gauge-svg { width: 180px; height: 110px; }
.gauge-score { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); text-align: center; }
.gauge-value { font-size: 30px; font-weight: 800; font-family: var(--font-mono); color: var(--text-primary); }
.gauge-unit { font-size: 12px; color: var(--text-muted); }
.score-legend { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); }
.legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.legend-range { margin-left: auto; color: var(--text-muted); font-family: var(--font-mono); font-size: 11px; }
.score-hint { margin-top: 12px; padding: 10px; background: var(--bg-elevated); border-radius: var(--radius); font-size: 12px; color: var(--text-muted); text-align: center; }

.breakdown-bars { display: flex; flex-direction: column; gap: 12px; }
.brow { display: flex; align-items: center; gap: 10px; }
.brow-label { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); width: 120px; flex-shrink: 0; }
.brow-icon { opacity: 0.7; display: flex; }
.brow-bar-wrap { flex: 1; display: flex; align-items: center; gap: 8px; }
.brow-bar { flex: 1; height: 5px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden; }
.brow-fill { height: 100%; border-radius: 3px; transition: width 0.7s ease; }
.brow-count { font-size: 12px; font-family: var(--font-mono); color: var(--text-secondary); width: 16px; text-align: right; }

.sev-bars { display: flex; flex-direction: column; gap: 14px; }
.sev-row {}
.sev-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.sev-dot-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); }
.sev-dot { width: 8px; height: 8px; border-radius: 50%; }
.sev-count { font-size: 14px; font-weight: 700; font-family: var(--font-mono); }
.sev-track { height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; }
.sev-fill { height: 100%; border-radius: 2px; transition: width 0.8s ease; opacity: 0.85; }

.history-chart canvas { display: block; }

.vuln-rows { display: flex; flex-direction: column; gap: 2px; }
.vuln-row { display: flex; align-items: center; gap: 12px; padding: 10px 10px; border-radius: var(--radius); transition: background var(--transition); }
.vuln-row:hover { background: var(--bg-elevated); }
.vr-bar { width: 3px; height: 36px; border-radius: 2px; flex-shrink: 0; }
.vbar-critical { background: var(--red); }
.vbar-high { background: var(--orange); }
.vbar-medium { background: var(--yellow); }
.vbar-low { background: var(--green); }
.vr-info { flex: 1; min-width: 0; }
.vr-title { font-size: 13px; font-weight: 500; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vr-meta { display: flex; align-items: center; gap: 6px; margin-top: 4px; flex-wrap: wrap; }
.vr-date { font-size: 11px; color: var(--text-muted); }
.vr-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.cvss-tag { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); padding: 2px 6px; background: var(--bg-elevated); border-radius: 4px; border: 1px solid var(--border); }

@media (max-width: 1100px) { .kpi-grid { grid-template-columns: repeat(2,1fr); } .db-row { grid-template-columns: 1fr; } }
</style>