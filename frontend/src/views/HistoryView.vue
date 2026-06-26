<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Historique des analyses</h1>
        <p class="page-subtitle">Évolution du risque cyber dans le temps pour {{ activeCompany?.name }}</p>
      </div>
      <button class="btn btn-secondary" @click="load">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Actualiser
      </button>
    </div>

    <div v-if="history.length >= 2" class="chart-card card card-p">
      <div class="chart-header">
        <div>
          <h3 class="card-title">Courbe d'évolution du score</h3>
          <p class="chart-subtitle">{{ history.length }} analyse{{ history.length > 1 ? 's' : '' }} enregistrée{{ history.length > 1 ? 's' : '' }}</p>
        </div>
        <div class="chart-legend">
          <div class="legend-item"><div class="leg-dot" style="background:#23d18b"></div>Faible (0–20)</div>
          <div class="legend-item"><div class="leg-dot" style="background:#e5c07b"></div>Modéré (20–45)</div>
          <div class="legend-item"><div class="leg-dot" style="background:#e8823a"></div>Élevé (45–70)</div>
          <div class="legend-item"><div class="leg-dot" style="background:#ef4444"></div>Critique (70+)</div>
        </div>
      </div>
      <div class="chart-wrap">
        <canvas ref="chartCanvas"></canvas>
      </div>
    </div>

    <div class="stats-row grid-4" v-if="history.length">
      <div class="stat-card card card-p">
        <div class="stat-icon cyan-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div>
        <div class="stat-val">{{ history.length }}</div>
        <div class="stat-lbl">Analyses effectuées</div>
      </div>
      <div class="stat-card card card-p">
        <div class="stat-icon purple-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
        <div class="stat-val mono">{{ avgScore }}</div>
        <div class="stat-lbl">Score moyen</div>
      </div>
      <div class="stat-card card card-p">
        <div class="stat-icon green-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></div>
        <div class="stat-val mono" :class="trend >= 0 ? 'text-critical' : 'text-low'">{{ trend >= 0 ? '+' : '' }}{{ trend }}</div>
        <div class="stat-lbl">Tendance (dernière vs avant-dernière)</div>
      </div>
      <div class="stat-card card card-p">
        <div class="stat-icon" :class="`${levelColor(latestLevel)}-icon`">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>
        </div>
        <div class="stat-val">
          <span class="badge" :class="`badge-${latestLevel}`">{{ levelLabel(latestLevel) }}</span>
        </div>
        <div class="stat-lbl">Niveau actuel</div>
      </div>
    </div>

    <div class="history-table card" v-if="history.length">
      <div class="ht-header card-p" style="padding-bottom:0">
        <h3 class="card-title">Détail des analyses</h3>
      </div>
      <table class="htable">
        <thead>
          <tr>
            <th>#</th>
            <th>Date</th>
            <th>Score</th>
            <th>Niveau</th>
            <th>Actifs analysés</th>
            <th>Vulnérabilités</th>
            <th>Variation</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(h, idx) in history" :key="h.id">
            <td class="mono text-muted" style="font-size:11px">{{ String(history.length - idx).padStart(2, '0') }}</td>
            <td>
              <div class="date-cell">
                <span class="date-main">{{ formatDate(h.timestamp) }}</span>
                <span class="date-time">{{ formatTime(h.timestamp) }}</span>
              </div>
            </td>
            <td>
              <div class="score-cell">
                <div class="score-bar-mini">
                  <div class="score-bar-mini-fill" :style="{ width: h.score + '%', background: scoreColor(h.score) }"></div>
                </div>
                <span class="score-val mono" :style="{ color: scoreColor(h.score) }">{{ h.score }}</span>
              </div>
            </td>
            <td><span class="badge" :class="`badge-${h.level}`">{{ levelLabel(h.level) }}</span></td>
            <td class="mono text-secondary">{{ h.assetsCount }}</td>
            <td class="mono text-secondary">{{ h.vulnerabilitiesCount }}</td>
            <td>
              <span v-if="idx < history.length - 1" class="variation" :class="variation(h, history[idx + 1]) >= 0 ? 'var-bad' : 'var-good'">
                {{ variation(h, history[idx + 1]) >= 0 ? '↑' : '↓' }} {{ Math.abs(variation(h, history[idx + 1])) }}
              </span>
              <span v-else class="text-muted" style="font-size:12px">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!history.length && !loading" class="empty-state">
      <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="6" height="14" rx="1"/><rect x="9" y="8" width="6" height="9" rx="1"/><rect x="15" y="12" width="6" height="5" rx="1"/></svg></div>
      <h3>Aucune analyse enregistrée</h3>
      <p>Lancez votre première analyse de risque pour commencer à tracer l'évolution</p>
      <router-link to="/risk" class="btn btn-primary">Lancer une analyse</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, nextTick } from 'vue'
import { api } from '@/composables/useApi'

const activeCompany = inject('activeCompany')
const history = ref([])
const loading = ref(true)
const chartCanvas = ref(null)

const avgScore = computed(() => {
  if (!history.value.length) return 0
  return Math.round(history.value.reduce((a, h) => a + h.score, 0) / history.value.length)
})

const trend = computed(() => {
  if (history.value.length < 2) return 0
  return history.value[0].score - history.value[1].score
})

const latestLevel = computed(() => history.value[0]?.level || 'low')

function levelLabel(l) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[l] || l }
function levelColor(l) { return { critical: 'red', high: 'orange', medium: 'yellow', low: 'green' }[l] || 'cyan' }
function scoreColor(s) { if (s >= 70) return '#ef4444'; if (s >= 45) return '#e8823a'; if (s >= 20) return '#e5c07b'; return '#23d18b' }
function formatDate(d) { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
function formatTime(d) { return new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }
function variation(a, b) { return a.score - b.score }

async function drawChart() {
  await nextTick()
  if (!chartCanvas.value || history.value.length < 2) return
  const canvas = chartCanvas.value
  const ctx = canvas.getContext('2d')
  const rect = canvas.parentElement.getBoundingClientRect()
  canvas.width = rect.width
  canvas.height = 280

  const data = [...history.value].reverse()
  const scores = data.map(h => h.score)
  const W = canvas.width, H = canvas.height
  const pad = { top: 30, right: 30, bottom: 50, left: 50 }
  const iW = W - pad.left - pad.right, iH = H - pad.top - pad.bottom

  ctx.clearRect(0, 0, W, H)

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light'
  const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'
  const labelColor = isDark ? 'rgba(139,143,168,0.8)' : 'rgba(74,78,106,0.8)'

  for (let i = 0; i <= 5; i++) {
    const y = pad.top + (iH / 5) * i
    const val = Math.round(100 - (100 / 5) * i)
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke()
    ctx.fillStyle = labelColor; ctx.font = '11px Inter'; ctx.textAlign = 'right'
    ctx.fillText(val, pad.left - 8, y + 4)
  }

  const zones = [{ y: 0, h: 20, color: 'rgba(35,209,139,0.04)' }, { y: 20, h: 25, color: 'rgba(229,192,123,0.05)' }, { y: 45, h: 25, color: 'rgba(232,130,58,0.05)' }, { y: 70, h: 30, color: 'rgba(239,68,68,0.06)' }]
  zones.forEach(z => {
    const y1 = pad.top + iH * (1 - (z.y + z.h) / 100)
    const y2 = pad.top + iH * (1 - z.y / 100)
    ctx.fillStyle = z.color
    ctx.fillRect(pad.left, y1, iW, y2 - y1)
  })

  const xStep = iW / (data.length - 1)
  const getX = i => pad.left + i * xStep
  const getY = v => pad.top + iH * (1 - v / 100)

  const gradient = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom)
  gradient.addColorStop(0, 'rgba(124,92,191,0.25)')
  gradient.addColorStop(1, 'rgba(124,92,191,0)')
  ctx.beginPath()
  ctx.moveTo(getX(0), H - pad.bottom)
  scores.forEach((s, i) => ctx.lineTo(getX(i), getY(s)))
  ctx.lineTo(getX(scores.length - 1), H - pad.bottom)
  ctx.closePath(); ctx.fillStyle = gradient; ctx.fill()

  ctx.beginPath(); ctx.strokeStyle = '#9b7ae0'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'
  scores.forEach((s, i) => { if (i === 0) ctx.moveTo(getX(i), getY(s)); else ctx.lineTo(getX(i), getY(s)) })
  ctx.stroke()

  scores.forEach((s, i) => {
    const color = scoreColor(s)
    ctx.beginPath(); ctx.arc(getX(i), getY(s), 5, 0, Math.PI * 2)
    ctx.fillStyle = color; ctx.fill()
    ctx.strokeStyle = isDark ? '#13141c' : '#ffffff'; ctx.lineWidth = 2; ctx.stroke()
    ctx.fillStyle = isDark ? 'rgba(232,234,242,0.9)' : 'rgba(26,28,46,0.9)'
    ctx.font = 'bold 10px Inter'; ctx.textAlign = 'center'
    ctx.fillText(s, getX(i), getY(s) - 10)
  })

  data.forEach((h, i) => {
    if (i % Math.ceil(data.length / 8) === 0 || data.length <= 8) {
      ctx.fillStyle = labelColor; ctx.font = '10px Inter'; ctx.textAlign = 'center'
      const d = new Date(h.timestamp)
      ctx.fillText(`${d.getDate()}/${d.getMonth() + 1}`, getX(i), H - 10)
    }
  })
}

async function load() {
  loading.value = true
  if (!activeCompany?.value?.id) { loading.value = false; return }
  history.value = await api.risk.history(activeCompany.value.id)
  loading.value = false
  drawChart()
}

onMounted(load)
</script>

<style scoped>
.chart-card { margin-bottom: 16px; }
.chart-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.card-title { font-size: 14px; font-weight: 600; }
.chart-subtitle { font-size: 12px; color: var(--text-muted); margin-top: 3px; }
.chart-legend { display: flex; gap: 14px; flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-secondary); }
.leg-dot { width: 8px; height: 8px; border-radius: 50%; }
.chart-wrap canvas { display: block; width: 100%; }

.stats-row { margin-bottom: 16px; }
.stat-card { display: flex; flex-direction: column; gap: 8px; }
.stat-icon { width: 36px; height: 36px; border-radius: var(--radius); display: flex; align-items: center; justify-content: center; }
.cyan-icon { background: var(--cyan-dim); color: var(--cyan); border: 1px solid var(--cyan-border); }
.purple-icon { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
.green-icon { background: var(--green-dim); color: var(--green); border: 1px solid rgba(35,209,139,0.25); }
.red-icon { background: var(--red-dim); color: var(--red); border: 1px solid rgba(244,125,125,0.25); }
.orange-icon { background: var(--orange-dim); color: var(--orange); border: 1px solid rgba(232,130,58,0.25); }
.yellow-icon { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(229,192,123,0.25); }
.stat-val { font-size: 26px; font-weight: 700; font-family: var(--font-mono); color: var(--text-primary); line-height: 1; }
.stat-lbl { font-size: 12px; color: var(--text-secondary); }

.history-table { overflow: hidden; }
.ht-header { margin-bottom: 0; }
.htable { width: 100%; border-collapse: collapse; }
.htable th { padding: 10px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-muted); border-bottom: 1px solid var(--border); white-space: nowrap; }
.htable td { padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.htable tr:last-child td { border-bottom: none; }
.htable tr:hover td { background: var(--bg-elevated); }

.date-cell { display: flex; flex-direction: column; gap: 2px; }
.date-main { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.date-time { font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); }

.score-cell { display: flex; align-items: center; gap: 10px; }
.score-bar-mini { width: 80px; height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; flex-shrink: 0; }
.score-bar-mini-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
.score-val { font-size: 14px; font-weight: 700; min-width: 28px; }

.variation { font-size: 12px; font-weight: 700; padding: 2px 7px; border-radius: 4px; }
.var-bad { background: rgba(244,125,125,0.12); color: var(--red); }
.var-good { background: rgba(35,209,139,0.12); color: var(--green); }
.mono { font-family: var(--font-mono); }
</style>
