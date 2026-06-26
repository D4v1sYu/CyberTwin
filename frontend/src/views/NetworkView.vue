<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Vue réseau</h1>
        <p class="page-subtitle">Lecture interactive du système d'information de {{ activeCompany?.name }}</p>
      </div>
      <div class="header-actions">
        <select v-model="layoutMode" class="input-field" style="width:150px" @change="buildGraph">
          <option value="force">Disposition libre</option>
          <option value="hierarchy">Disposition par couches</option>
        </select>
        <button class="btn btn-secondary" @click="load">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
          Recharger
        </button>
      </div>
    </div>

    <div class="network-legend">
      <div class="legend-item" v-for="t in assetTypes" :key="t.key">
        <div class="legend-node" :style="{ background: t.color, borderColor: t.border }"></div>
        <span>{{ t.label }}</span>
      </div>
      <div class="legend-sep"></div>
      <div class="legend-item"><div class="legend-vuln critical"></div>Critique</div>
      <div class="legend-item"><div class="legend-vuln high"></div>Élevé</div>
      <div class="legend-item"><div class="legend-globe"></div>Exposition Internet</div>
    </div>

    <div class="network-card card">
      <div v-if="loading" class="empty-state"><div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg></div><h3>Chargement des actifs…</h3></div>
      <div v-else-if="nodes.length === 0" class="empty-state">
        <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="12" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/></svg></div>
        <h3>Aucun actif</h3>
        <p>Ajoutez quelques actifs pour faire apparaître la vue réseau</p>
      </div>
      <div v-else class="canvas-wrap" ref="canvasWrap">
        <canvas 
          ref="networkCanvas" 
          @mousedown="onMouseDown"
          @mousemove="onMouseMove" 
          @mouseup="onMouseUp"
          @mouseleave="onMouseLeave"
          @click="onCanvasClick">
        </canvas>
        <div v-if="selectedNode" class="node-tooltip" :style="{ left: tooltipX + 'px', top: tooltipY + 'px' }">
          <div class="tt-name">{{ selectedNode.asset.name }}</div>
          <div class="tt-type">{{ typeLabel(selectedNode.asset.type) }}</div>
          <div class="tt-ip" v-if="selectedNode.asset.ip">{{ selectedNode.asset.ip }}</div>
          <div class="tt-vulns" v-if="selectedNode.vulnCount > 0">
            <span class="tt-vuln-badge" :class="`tt-${selectedNode.worstSeverity}`">{{ selectedNode.vulnCount }} vulnérabilité{{ selectedNode.vulnCount > 1 ? 's' : '' }}</span>
          </div>
          <div class="tt-internet" v-if="selectedNode.asset.internetFacing"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="vertical-align:middle;margin-right:6px"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>Visible depuis Internet</div>
          <router-link :to="`/assets/${selectedNode.asset.id}`" class="tt-link">Voir la fiche →</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, inject, watch, nextTick } from 'vue'
import { api } from '@/composables/useApi'

const activeCompany = inject('activeCompany')
const canvasWrap = ref(null)
const networkCanvas = ref(null)
const loading = ref(true)
const layoutMode = ref('force')
const nodes = ref([])
const edges = ref([])
const hoveredNode = ref(null)
const selectedNode = ref(null)
const draggedNode = ref(null)
const tooltipX = ref(0)
const tooltipY = ref(0)

let assets = [], vulns = [], animFrame = null
let dragStartX = 0, dragStartY = 0, isDragging = false

const assetTypes = [
  { key: 'web_server', label: 'Serveur web', color: 'rgba(33,212,253,0.15)', border: '#21d4fd' },
  { key: 'database', label: 'Base de données', color: 'rgba(155,122,224,0.15)', border: '#9b7ae0' },
  { key: 'workstation', label: 'Poste de travail', color: 'rgba(35,209,139,0.15)', border: '#23d18b' },
  { key: 'router', label: 'Routeur', color: 'rgba(229,192,123,0.15)', border: '#e5c07b' },
  { key: 'firewall', label: 'Pare-feu', color: 'rgba(232,130,58,0.15)', border: '#e8823a' },
  { key: 'business_app', label: 'Application métier', color: 'rgba(244,125,125,0.15)', border: '#f47d7d' }
]

const TYPE_COLORS = { web_server: '#21d4fd', database: '#9b7ae0', workstation: '#23d18b', router: '#e5c07b', firewall: '#e8823a', business_app: '#f47d7d' }
const TYPE_CONNECTIONS = { firewall: ['router','web_server'], router: ['web_server','firewall','workstation','business_app'], web_server: ['database','business_app'], database: [], business_app: ['database','workstation'], workstation: [] }

function typeLabel(t) { return { web_server: 'Serveur web', database: 'Base de données', workstation: 'Poste de travail', router: 'Routeur', firewall: 'Pare-feu', business_app: 'Application métier' }[t] || t }

function buildGraph() {
  if (animFrame) cancelAnimationFrame(animFrame)
  
  const W = canvasWrap.value?.clientWidth || 800
  const H = 500

  nodes.value = assets.map((a, i) => {
    const assetVulns = vulns.filter(v => v.assetId === a.id && v.status !== 'resolved')
    const worst = assetVulns.sort((x, y) => { const o = { critical:0,high:1,medium:2,low:3 }; return (o[x.severity]||4)-(o[y.severity]||4) })[0]
    return {
      id: a.id, asset: a,
      x: layoutMode.value === 'hierarchy' ? getHierarchyX(a, i, W) : W / 2 + (Math.random() - 0.5) * 100,
      y: layoutMode.value === 'hierarchy' ? getHierarchyY(a) : H / 2 + (Math.random() - 0.5) * 100,
      vx: 0, vy: 0, r: 28,
      color: TYPE_COLORS[a.type] || '#8b8fa8',
      vulnCount: assetVulns.length,
      worstSeverity: worst?.severity || null
    }
  })

  edges.value = []
  for (const node of nodes.value) {
    const reachable = TYPE_CONNECTIONS[node.asset.type] || []
    for (const other of nodes.value) {
      if (other.id !== node.id && reachable.includes(other.asset.type)) {
        const exists = edges.value.some(e => (e.from === node.id && e.to === other.id) || (e.from === other.id && e.to === node.id))
        if (!exists) edges.value.push({ from: node.id, to: other.id })
      }
    }
  }

  if (layoutMode.value === 'force') runForceLayout()
  else draw()
}

function getHierarchyY(a) {
  const layers = { firewall: 80, router: 180, web_server: 280, business_app: 280, database: 380, workstation: 380 }
  return layers[a.type] || 280
}

function getHierarchyX(a, i, W) {
  const sameType = assets.filter(x => x.type === a.type)
  const idx = sameType.indexOf(a)
  return (W / (sameType.length + 1)) * (idx + 1)
}

function runForceLayout() {
  const tick = () => {
    const W = canvasWrap.value?.clientWidth || 800
    const H = 500
    const cx = W / 2
    const cy = H / 2

    for (let i = 0; i < nodes.value.length; i++) {
      const a = nodes.value[i]
      
      a.vx += (cx - a.x) * 0.003
      a.vy += (cy - a.y) * 0.003
      
      a.vx += (Math.random() - 0.5) * 0.3
      a.vy += (Math.random() - 0.5) * 0.3

      for (let j = i + 1; j < nodes.value.length; j++) {
        const b = nodes.value[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.max(1, Math.sqrt(dx*dx + dy*dy))
        
        const force = 1800 / (dist * dist)
        const fx = (dx / dist) * force
        const fy = (dy / dist) * force
        
        a.vx -= fx
        a.vy -= fy
        b.vx += fx
        b.vy += fy
        
        const attractForce = dist * 0.0002
        a.vx += (dx / dist) * attractForce
        a.vy += (dy / dist) * attractForce
        b.vx -= (dx / dist) * attractForce
        b.vy -= (dy / dist) * attractForce
      }
    }

    for (const e of edges.value) {
      const a = nodes.value.find(n => n.id === e.from)
      const b = nodes.value.find(n => n.id === e.to)
      if (!a || !b) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.max(1, Math.sqrt(dx*dx + dy*dy))
      
      const force = (dist - 120) * 0.015
      const fx = (dx / dist) * force
      const fy = (dy / dist) * force
      a.vx += fx
      a.vy += fy
      b.vx -= fx
      b.vy -= fy
    }

    for (const n of nodes.value) {
      if (draggedNode.value?.id === n.id) {
        n.vx = 0
        n.vy = 0
        continue
      }
      n.vx *= 0.85
      n.vy *= 0.85
      n.x = Math.max(n.r, Math.min(W - n.r, n.x + n.vx))
      n.y = Math.max(n.r, Math.min(H - n.r, n.y + n.vy))
    }

    draw()
    animFrame = requestAnimationFrame(tick)
  }
  
  if (animFrame) cancelAnimationFrame(animFrame)
  animFrame = requestAnimationFrame(tick)
}

function draw() {
  if (!networkCanvas.value) return
  const canvas = networkCanvas.value
  const W = canvasWrap.value?.clientWidth || 800
  const H = 500
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light'
  ctx.clearRect(0, 0, W, H)

  for (const e of edges.value) {
    const a = nodes.value.find(n => n.id === e.from)
    const b = nodes.value.find(n => n.id === e.to)
    if (!a || !b) continue
    ctx.beginPath()
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([4, 4])
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    ctx.setLineDash([])
  }

  for (const node of nodes.value) {
    const isHovered = hoveredNode.value?.id === node.id
    const isSelected = selectedNode.value?.id === node.id
    const isDragged = draggedNode.value?.id === node.id

    if (node.asset.internetFacing) {
      ctx.beginPath()
      ctx.arc(node.x, node.y, node.r + 8, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(33,212,253,0.3)'
      ctx.lineWidth = 1.5
      ctx.setLineDash([3, 3])
      ctx.stroke()
      ctx.setLineDash([])
    }

    ctx.beginPath()
    ctx.arc(node.x, node.y, node.r + (isHovered || isSelected || isDragged ? 4 : 0), 0, Math.PI * 2)
    ctx.fillStyle = isDark ? 'rgba(26,28,40,0.95)' : 'rgba(255,255,255,0.95)'
    ctx.fill()
    ctx.strokeStyle = node.color
    ctx.lineWidth = isSelected || isDragged ? 3 : 2
    ctx.stroke()

    if (node.vulnCount > 0) {
      const sevColor = { critical: '#ef4444', high: '#e8823a', medium: '#e5c07b', low: '#23d18b' }[node.worstSeverity] || '#ef4444'
      ctx.beginPath()
      ctx.arc(node.x + node.r - 4, node.y - node.r + 4, 8, 0, Math.PI * 2)
      ctx.fillStyle = sevColor; ctx.fill()
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(node.vulnCount > 9 ? '9+' : node.vulnCount, node.x + node.r - 4, node.y - node.r + 4)
    }

    ctx.font = `${isHovered ? 'bold ' : ''}11px Inter`
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'
    ctx.fillStyle = isDark ? 'rgba(232,234,242,0.9)' : 'rgba(26,28,46,0.9)'
    const label = node.asset.name.length > 16 ? node.asset.name.slice(0, 14) + '…' : node.asset.name
    ctx.fillText(label, node.x, node.y + node.r + 5)
  }
}

function onMouseDown(e) {
  const rect = networkCanvas.value.getBoundingClientRect()
  const mx = e.clientX - rect.left, my = e.clientY - rect.top
  dragStartX = e.clientX
  dragStartY = e.clientY
  isDragging = false
  const clicked = nodes.value.find(n => Math.hypot(n.x - mx, n.y - my) < n.r + 6)
  if (clicked) {
    draggedNode.value = clicked
    networkCanvas.value.style.cursor = 'grabbing'
  }
}

function onMouseMove(e) {
  const rect = networkCanvas.value.getBoundingClientRect()
  const mx = e.clientX - rect.left, my = e.clientY - rect.top

  if (draggedNode.value) {
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 3) isDragging = true
    draggedNode.value.x = mx
    draggedNode.value.y = my
    if (layoutMode.value === 'hierarchy') draw()
  } else {
    hoveredNode.value = nodes.value.find(n => Math.hypot(n.x - mx, n.y - my) < n.r + 6) || null
    networkCanvas.value.style.cursor = hoveredNode.value ? 'grab' : 'default'
    if (layoutMode.value === 'hierarchy') draw()
  }
}

function onMouseUp() {
  if (draggedNode.value) networkCanvas.value.style.cursor = 'grab'
  draggedNode.value = null
}

function onMouseLeave() {
  draggedNode.value = null
  hoveredNode.value = null
  if (layoutMode.value === 'hierarchy') draw()
}

function onCanvasClick(e) {
  if (isDragging) return
  const rect = networkCanvas.value.getBoundingClientRect()
  const mx = e.clientX - rect.left, my = e.clientY - rect.top
  const clicked = nodes.value.find(n => Math.hypot(n.x - mx, n.y - my) < n.r + 6)
  if (clicked) {
    selectedNode.value = clicked === selectedNode.value ? null : clicked
    tooltipX.value = Math.min(e.offsetX + 12, (canvasWrap.value?.clientWidth || 800) - 200)
    tooltipY.value = e.offsetY - 10
  } else {
    selectedNode.value = null
  }
  draw()
}

async function load() {
  loading.value = true
  const cid = activeCompany?.value?.id
  if (!cid) { loading.value = false; return }
  const [a, v] = await Promise.all([api.assets.list({ companyId: cid }), api.vulnerabilities.list({ companyId: cid })])
  assets = a; vulns = v
  loading.value = false
  await nextTick()
  buildGraph()
}

watch(() => activeCompany?.value?.id, load)
onMounted(load)
</script>

<style scoped>
.header-actions { display: flex; gap: 8px; }
.network-legend { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; padding: 10px 16px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius); }
.legend-item { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-secondary); }
.legend-node { width: 12px; height: 12px; border-radius: 50%; border: 2px solid; }
.legend-vuln { width: 10px; height: 10px; border-radius: 50%; }
.legend-vuln.critical { background: #ef4444; }
.legend-vuln.high { background: #e8823a; }
.legend-globe { width: 12px; height: 12px; border-radius: 50%; border: 2px dashed rgba(33,212,253,0.5); }
.legend-sep { width: 1px; height: 16px; background: var(--border); }
.network-card { overflow: hidden; }
.canvas-wrap { position: relative; width: 100%; }
.canvas-wrap canvas { display: block; width: 100%; }
.node-tooltip { position: absolute; background: var(--bg-surface); border: 1px solid var(--border-bright); border-radius: var(--radius); padding: 12px 14px; box-shadow: var(--shadow-lg); z-index: 10; min-width: 160px; max-width: 220px; pointer-events: none; }
.tt-name { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px; }
.tt-type { font-size: 11px; color: var(--text-secondary); margin-bottom: 4px; }
.tt-ip { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); margin-bottom: 6px; }
.tt-vulns { margin-bottom: 4px; }
.tt-vuln-badge { font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 100px; }
.tt-critical { background: rgba(244,125,125,0.15); color: var(--red); }
.tt-high { background: rgba(232,130,58,0.15); color: var(--orange); }
.tt-medium { background: rgba(229,192,123,0.15); color: var(--yellow); }
.tt-internet { font-size: 11px; color: var(--yellow); margin-bottom: 6px; }
.tt-link { font-size: 11px; color: var(--accent-bright); display: block; pointer-events: all; }
</style>