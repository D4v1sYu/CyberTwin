<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Comparaison des entreprises</h1>
        <p class="page-subtitle">Vue comparative de la posture cyber des organisations</p>
      </div>
      <button class="btn btn-secondary" @click="load" :disabled="loading">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Recharger
      </button>
    </div>

    <div v-if="loading" class="grid-3">
      <div v-for="i in 3" :key="i" class="skeleton" style="height:400px; border-radius:12px"></div>
    </div>

    <template v-else-if="data.length">
      <div class="compare-cards">
        <div v-for="(item, idx) in data" :key="item.company.id" class="compare-card card"
          :class="{ 'best-card': item.score === bestScore, 'worst-card': item.score === worstScore }">
          <div class="cc-rank">#{{ idx + 1 }}</div>
          <div class="cc-top">
            <div class="cc-avatar" :style="{ background: avatarColor(idx) }">{{ avatarChar(item.company.name) }}</div>
            <div class="cc-info">
              <h3 class="cc-name">{{ item.company.name }}</h3>
              <span class="badge badge-accent">{{ item.company.sector }}</span>
            </div>
            <div class="cc-score-badge" :class="`score-${item.level}`">
              <span class="csb-val">{{ item.score }}</span>
              <span class="csb-unit">/100</span>
            </div>
          </div>

          <div class="score-bar-row">
            <div class="score-bar-track">
              <div class="score-bar-fill" :style="{ width: item.score + '%', background: levelColor(item.level) }"></div>
            </div>
            <span class="badge" :class="`badge-${item.level}`">{{ item.label }}</span>
          </div>

          <div class="cc-metrics">
            <div class="metric-row" v-for="m in metrics(item)" :key="m.label">
              <div class="metric-label">{{ m.label }}</div>
              <div class="metric-val" :class="m.class">{{ m.value }}</div>
            </div>
          </div>

          <div class="cc-sev-bars">
            <div class="sev-mini" v-for="sev in sevItems(item)" :key="sev.key">
              <div class="sev-mini-label">{{ sev.label }}</div>
              <div class="sev-mini-bar">
                <div class="sev-mini-fill" :style="{ width: maxVulns > 0 ? (sev.count / maxVulns) * 100 + '%' : '0%', background: sev.color }"></div>
              </div>
              <div class="sev-mini-count" :style="{ color: sev.color }">{{ sev.count }}</div>
            </div>
          </div>

          <div class="best-badge" v-if="item.score === bestScore"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg> Meilleur score</div>
          <div class="worst-badge" v-if="item.score === worstScore && data.length > 1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg> À améliorer en priorité</div>
        </div>
      </div>

      <div class="radar-section card card-p">
        <h3 class="section-title" style="margin-bottom:20px">Vue comparative — score de risque</h3>
        <div class="radar-wrap">
          <canvas ref="radarCanvas" height="300"></canvas>
        </div>
      </div>

      <div class="compare-table card">
        <div class="ct-header card-p" style="padding-bottom:0">
          <h3 class="section-title">Détail comparatif</h3>
        </div>
        <table class="ctable">
          <thead>
            <tr>
              <th>Indicateur</th>
              <th v-for="item in data" :key="item.company.id">{{ item.company.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="row-label">Score de risque</td>
              <td v-for="item in data" :key="item.company.id">
                <span class="mono" :style="{ color: levelColor(item.level), fontWeight: 700 }">{{ item.score }}/100</span>
              </td>
            </tr>
            <tr>
              <td class="row-label">Niveau de risque</td>
              <td v-for="item in data" :key="item.company.id">
                <span class="badge" :class="`badge-${item.level}`">{{ item.label }}</span>
              </td>
            </tr>
            <tr>
              <td class="row-label">Actifs suivis</td>
              <td v-for="item in data" :key="item.company.id" class="mono">{{ item.assetsTotal }}</td>
            </tr>
            <tr>
              <td class="row-label">Exposés à Internet</td>
              <td v-for="item in data" :key="item.company.id" class="mono" :class="item.internetFacing > 3 ? 'text-high' : ''">{{ item.internetFacing }}</td>
            </tr>
            <tr>
              <td class="row-label">Vulnérabilités actives</td>
              <td v-for="item in data" :key="item.company.id" class="mono" :class="item.openVulnerabilities > 0 ? 'text-high' : 'text-low'">{{ item.openVulnerabilities }}</td>
            </tr>
            <tr>
              <td class="row-label">Critiques</td>
              <td v-for="item in data" :key="item.company.id" class="mono" :class="item.bySeverity.critical > 0 ? 'text-critical' : ''">{{ item.bySeverity.critical }}</td>
            </tr>
            <tr>
              <td class="row-label">Élevées</td>
              <td v-for="item in data" :key="item.company.id" class="mono" :class="item.bySeverity.high > 0 ? 'text-high' : ''">{{ item.bySeverity.high }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <div v-else-if="!loading" class="empty-state">
      <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="6" height="14" rx="1"/><rect x="9" y="8" width="6" height="9" rx="1"/><rect x="15" y="12" width="6" height="5" rx="1"/></svg></div>
      <h3>Données insuffisantes</h3>
      <p>Ajoutez plusieurs entreprises pour effectuer une comparaison</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { api } from '@/composables/useApi'
import { stripEmoji } from '@/utils/stripEmoji'

function avatarChar(name) { const s = stripEmoji(name || ''); return s ? s[0] : '?' }

const data = ref([])
const loading = ref(true)
const radarCanvas = ref(null)

const bestScore = computed(() => data.value.length ? Math.min(...data.value.map(d => d.score)) : 0)
const worstScore = computed(() => data.value.length ? Math.max(...data.value.map(d => d.score)) : 0)
const maxVulns = computed(() => {
  let mx = 0
  data.value.forEach(d => { const total = Object.values(d.bySeverity).reduce((a,b) => a+b, 0); if (total > mx) mx = total })
  return Math.max(mx, 1)
})

const avatarColors = ['#7c5cbf', '#21d4fd', '#23d18b', '#e8823a']
function avatarColor(idx) { return avatarColors[idx % avatarColors.length] }
function levelColor(l) { return { critical: '#ef4444', high: '#e8823a', medium: '#e5c07b', low: '#23d18b' }[l] || '#8b8fa8' }

function metrics(item) {
  return [
    { label: 'Actifs suivis', value: item.assetsTotal, class: '' },
    { label: 'Exposés à Internet', value: item.internetFacing, class: item.internetFacing > 3 ? 'text-high' : '' },
    { label: 'Vulnérabilités actives', value: item.openVulnerabilities, class: item.openVulnerabilities > 0 ? 'text-critical' : 'text-low' },
  ]
}

function sevItems(item) {
  return [
    { key: 'critical', label: 'Critique', color: '#ef4444', count: item.bySeverity.critical || 0 },
    { key: 'high', label: 'Élevée', color: '#e8823a', count: item.bySeverity.high || 0 },
    { key: 'medium', label: 'Moyenne', color: '#e5c07b', count: item.bySeverity.medium || 0 },
    { key: 'low', label: 'Faible', color: '#23d18b', count: item.bySeverity.low || 0 }
  ]
}

async function drawRadar() {
  await nextTick()
  if (!radarCanvas.value || !data.value.length) return
  const canvas = radarCanvas.value
  const W = canvas.parentElement.clientWidth
  canvas.width = W; canvas.height = 300
  const ctx = canvas.getContext('2d')
  const cx = W / 2, cy = 150, R = Math.min(W / 2 - 60, 120)
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light'

  ctx.clearRect(0, 0, W, 300)

  const labels = ['Score\nrisque', 'Actifs\nexposés', 'Vulns\nouvertes', 'Critiques', 'Élevées']
  const N = labels.length

  const getXY = (i, r) => {
    const angle = (2 * Math.PI * i) / N - Math.PI / 2
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  }

  for (let ring = 1; ring <= 4; ring++) {
    ctx.beginPath()
    for (let i = 0; i < N; i++) {
      const { x, y } = getXY(i, R * ring / 4)
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'
    ctx.lineWidth = 1; ctx.stroke()
  }

  for (let i = 0; i < N; i++) {
    const { x, y } = getXY(i, R)
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y)
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1; ctx.stroke()
    const lx = cx + (R + 28) * Math.cos((2 * Math.PI * i) / N - Math.PI / 2)
    const ly = cy + (R + 28) * Math.sin((2 * Math.PI * i) / N - Math.PI / 2)
    ctx.fillStyle = isDark ? 'rgba(139,143,168,0.9)' : 'rgba(74,78,106,0.9)'
    ctx.font = '10px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    labels[i].split('\n').forEach((line, li) => ctx.fillText(line, lx, ly + li * 12 - 6))
  }

  const maxValues = [100, 10, 20, 10, 10]
  const getValues = (item) => [
    item.score,
    Math.min(item.internetFacing, maxValues[1]),
    Math.min(item.openVulnerabilities, maxValues[2]),
    Math.min(item.bySeverity.critical, maxValues[3]),
    Math.min(item.bySeverity.high, maxValues[4])
  ]

  const colors = ['rgba(124,92,191,0.7)', 'rgba(33,212,253,0.7)', 'rgba(35,209,139,0.7)', 'rgba(232,130,58,0.7)']

  data.value.forEach((item, idx) => {
    const vals = getValues(item)
    ctx.beginPath()
    for (let i = 0; i < N; i++) {
      const r = R * (vals[i] / maxValues[i])
      const { x, y } = getXY(i, r)
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = colors[idx % colors.length].replace('0.7', '0.12')
    ctx.fill()
    ctx.strokeStyle = colors[idx % colors.length]
    ctx.lineWidth = 2; ctx.stroke()

    const legendX = 20 + idx * 160
    if (legendX + 150 < W) {
      ctx.fillStyle = colors[idx % colors.length]
      ctx.fillRect(legendX, 280, 12, 3)
      ctx.fillStyle = isDark ? 'rgba(232,234,242,0.9)' : 'rgba(26,28,46,0.9)'
      ctx.font = '11px Inter'; ctx.textAlign = 'left'
      ctx.fillText(item.company.name.slice(0, 18), legendX + 16, 284)
    }
  })
}

async function load() {
  loading.value = true
  data.value = await api.risk.compare()
  data.value.sort((a, b) => a.score - b.score)
  loading.value = false
  drawRadar()
}

onMounted(load)
</script>

<style scoped>
.compare-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; margin-bottom: 16px; }

.compare-card { padding: 20px; position: relative; transition: border-color var(--transition), transform var(--transition); }
.compare-card:hover { transform: translateY(-2px); }
.best-card { border-color: var(--green); box-shadow: 0 0 0 1px rgba(35,209,139,0.15); }
.worst-card { border-color: var(--orange); }

.cc-rank { position: absolute; top: 14px; right: 16px; font-size: 11px; font-weight: 700; font-family: var(--font-mono); color: var(--text-muted); }
.cc-top { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.cc-avatar { width: 40px; height: 40px; border-radius: var(--radius); display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 800; color: #fff; flex-shrink: 0; }
.cc-info { flex: 1; min-width: 0; }
.cc-name { font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cc-score-badge { text-align: right; flex-shrink: 0; }
.csb-val { font-size: 22px; font-weight: 800; font-family: var(--font-mono); }
.csb-unit { font-size: 11px; color: var(--text-muted); }
.score-critical .csb-val { color: var(--red); }
.score-high .csb-val { color: var(--orange); }
.score-medium .csb-val { color: var(--yellow); }
.score-low .csb-val { color: var(--green); }

.score-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.score-bar-track { flex: 1; height: 5px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden; }
.score-bar-fill { height: 100%; border-radius: 3px; transition: width 0.8s ease; }

.cc-metrics { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; padding: 12px; background: var(--bg-elevated); border-radius: var(--radius); }
.metric-row { display: flex; align-items: center; justify-content: space-between; }
.metric-label { font-size: 12px; color: var(--text-secondary); }
.metric-val { font-size: 13px; font-weight: 600; font-family: var(--font-mono); color: var(--text-primary); }

.cc-sev-bars { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.sev-mini { display: flex; align-items: center; gap: 8px; }
.sev-mini-label { font-size: 10px; color: var(--text-muted); width: 32px; flex-shrink: 0; }
.sev-mini-bar { flex: 1; height: 4px; background: var(--bg-elevated); border-radius: 2px; overflow: hidden; }
.sev-mini-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
.sev-mini-count { font-size: 11px; font-weight: 700; font-family: var(--font-mono); width: 20px; text-align: right; }

.best-badge { font-size: 11px; font-weight: 600; color: var(--green); padding: 4px 10px; background: var(--green-dim); border: 1px solid rgba(35,209,139,0.25); border-radius: 100px; display: inline-block; }
.worst-badge { font-size: 11px; font-weight: 600; color: var(--orange); padding: 4px 10px; background: var(--orange-dim); border: 1px solid rgba(232,130,58,0.25); border-radius: 100px; display: inline-block; }

.radar-section { margin-bottom: 16px; }
.section-title { font-size: 14px; font-weight: 600; }
.radar-wrap canvas { display: block; width: 100%; }

.compare-table { overflow: hidden; }
.ct-header { margin-bottom: 0; }
.ctable { width: 100%; border-collapse: collapse; }
.ctable th { padding: 10px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-muted); border-bottom: 1px solid var(--border); }
.ctable td { padding: 10px 16px; border-bottom: 1px solid var(--border); font-size: 13px; }
.ctable tr:last-child td { border-bottom: none; }
.ctable tr:hover td { background: var(--bg-elevated); }
.row-label { font-weight: 500; color: var(--text-secondary); }
.mono { font-family: var(--font-mono); }
.badge-accent { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
.text-critical { color: var(--red); }
.text-high { color: var(--orange); }
.text-low { color: var(--green); }
</style>