<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Analyse de risque cyber</h1>
        <p class="page-subtitle">Calcul automatique du niveau de risque de l'organisation</p>
      </div>
      <button class="btn btn-primary btn-lg" @click="runAnalysis" :disabled="store.loading">
        <svg v-if="store.loading" class="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>
        {{ store.loading ? 'Analyse en cours…' : 'Lancer l\'analyse' }}
      </button>
    </div>

    <div v-if="!result && !store.loading" class="pre-analysis card">
      <div class="pre-analysis-inner">
        <div class="pre-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <h2>Prêt pour l'analyse</h2>
        <p>CyberTwin va analyser vos actifs et vulnérabilités pour calculer le score de risque de votre organisation.</p>
        <div class="pre-checklist">
          <div class="check-item" :class="assetsOk ? 'check-ok' : 'check-warn'">
            <svg v-if="assetsOk" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            {{ assetCount }} actif{{ assetCount > 1 ? 's' : '' }} inventorié{{ assetCount > 1 ? 's' : '' }}
          </div>
          <div class="check-item" :class="vulnsOk ? 'check-ok' : 'check-warn'">
            <svg v-if="vulnsOk" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            {{ vulnCount }} vulnérabilité{{ vulnCount > 1 ? 's' : '' }} enregistrée{{ vulnCount > 1 ? 's' : '' }}
          </div>
        </div>
        <button class="btn btn-primary btn-lg" @click="runAnalysis" :disabled="!assetsOk">Démarrer l'analyse</button>
      </div>
    </div>

    <div v-if="result" class="risk-results">
      <div class="risk-score-row">
        <div class="score-main card card-p">
          <div class="score-label-top">Score de risque global</div>
          <div class="score-big">
            <span class="score-number" :class="`text-${result.level}`">{{ result.score }}</span>
            <span class="score-denom">/100</span>
          </div>
          <div class="score-level-badge">
            <div class="level-dot" :style="{ background: result.color }"></div>
            <span class="level-text">Risque {{ result.label }}</span>
          </div>
          <div class="score-bar-wrap">
            <div class="score-bar-track">
              <div class="score-bar-fill" :style="{ width: `${result.score}%`, background: result.color }"></div>
            </div>
          </div>
          <div class="score-meta">
            <span>{{ result.assetsAnalyzed }} actifs analysés</span>
            <span>{{ result.vulnerabilitiesFound }} vulnérabilités détectées</span>
          </div>
        </div>

        <div class="score-breakdown card card-p">
          <h3 class="section-title">Score par actif</h3>
          <div class="breakdown-list">
            <div v-for="item in sortedBreakdown" :key="item.assetId" class="breakdown-item">
              <div class="breakdown-item-name">{{ item.assetName }}</div>
              <div class="breakdown-item-bar-wrap">
                <div class="breakdown-item-bar">
                  <div class="breakdown-item-fill" :style="{ width: `${(item.score / maxBreakdownScore) * 100}%` }"></div>
                </div>
                <span class="breakdown-item-score">{{ item.score.toFixed(1) }}</span>
              </div>
              <div class="breakdown-item-meta">
                <span class="text-muted">{{ item.vulnerabilityCount }} vulnérabilité{{ item.vulnerabilityCount > 1 ? 's' : '' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="trends-row grid-4">
        <div class="trend-card card card-p">
          <div class="trend-icon critical-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div class="trend-value">{{ result.criticalVulnerabilities }}</div>
          <div class="trend-label">Vulnérabilités critiques</div>
        </div>
        <div class="trend-card card card-p">
          <div class="trend-icon orange-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>
          </div>
          <div class="trend-value">{{ result.trends.criticalAssetsExposed }}/{{ result.trends.totalCriticalAssets }}</div>
          <div class="trend-label">Actifs critiques exposés</div>
        </div>
        <div class="trend-card card card-p">
          <div class="trend-icon yellow-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          </div>
          <div class="trend-value">{{ result.trends.averageCvss }}</div>
          <div class="trend-label">Score CVSS moyen</div>
        </div>
        <div class="trend-card card card-p">
          <div class="trend-icon cyan-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
          </div>
          <div class="trend-value">{{ result.trends.vulnerabilityDensity }}</div>
          <div class="trend-label">Vulnérabilités / actif</div>
        </div>
      </div>

      <div class="recs-section">
        <div class="section-header">
          <h2 class="section-heading">Plan de remédiation recommandé</h2>
          <span class="badge badge-accent">{{ result.recommendations.length }} actions</span>
        </div>
        <div class="rec-list">
          <div v-for="(rec, idx) in result.recommendations" :key="idx" class="rec-card card card-p" :class="`rec-impact-${rec.impact}`">
            <div class="rec-header">
              <div class="rec-priority">{{ String(rec.priority).padStart(2, '0') }}</div>
              <div class="rec-badges">
                <span class="badge" :class="`badge-${rec.impact}`">{{ impactLabel(rec.impact) }}</span>
                <span class="effort-badge" :class="`effort-${rec.effort}`">Effort {{ effortLabel(rec.effort) }}</span>
              </div>
            </div>
            <div class="rec-category">{{ rec.category }}</div>
            <h4 class="rec-title">{{ rec.title }}</h4>
            <p class="rec-desc">{{ rec.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch } from 'vue'
import { useRiskStore, useAssetsStore, useVulnerabilitiesStore, useStatsStore } from '@/stores'

const store = useRiskStore()
const assetsStore = useAssetsStore()
const vulnStore = useVulnerabilitiesStore()
const statsStore = useStatsStore()
const showToast = inject('showToast')
const activeCompany = inject('activeCompany')

const result = computed(() => store.result)

const assetCount = computed(() => assetsStore.assets.length)
const vulnCount = computed(() => vulnStore.vulnerabilities.length)
const assetsOk = computed(() => assetCount.value > 0)
const vulnsOk = computed(() => vulnCount.value > 0)

const sortedBreakdown = computed(() => {
  if (!result.value) return []
  return [...result.value.breakdown.byAsset].sort((a, b) => b.score - a.score)
})

const maxBreakdownScore = computed(() => {
  if (!sortedBreakdown.value.length) return 1
  return Math.max(...sortedBreakdown.value.map(b => b.score), 1)
})

function impactLabel(i) { return { critical: 'Impact critique', high: 'Impact élevé', medium: 'Impact modéré', low: 'Impact faible' }[i] || i }
function effortLabel(e) { return { low: 'faible', medium: 'moyen', high: 'élevé' }[e] || e }

async function runAnalysis() {
  try {
    await store.calculate(activeCompany?.value?.id)
    await statsStore.fetch(activeCompany?.value?.id)
    showToast('Analyse terminée avec succès', 'success')
  } catch {
    showToast('Erreur lors de l\'analyse', 'error')
  }
}

watch(() => activeCompany?.value?.id, async (id) => {
  if (id) {
    store.clear()
    await Promise.all([assetsStore.fetchAll({ companyId: id }), vulnStore.fetchAll({ companyId: id }), store.fetchHistory(id)])
  }
})
onMounted(async () => {
  const id = activeCompany?.value?.id
  await Promise.all([assetsStore.fetchAll({ companyId: id }), vulnStore.fetchAll({ companyId: id }), store.fetchHistory(id)])
})
</script>

<style scoped>
.pre-analysis {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}
.pre-analysis-inner { text-align: center; max-width: 440px; }
.pre-icon {
  width: 80px;
  height: 80px;
  background: var(--accent-dim);
  border: 1px solid rgba(124,92,191,0.3);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: var(--accent-bright);
}
.pre-analysis-inner h2 { font-size: 20px; font-weight: 700; margin-bottom: 10px; }
.pre-analysis-inner p { font-size: 13px; color: var(--text-secondary); margin-bottom: 24px; line-height: 1.6; }

.pre-checklist { display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; text-align: left; }
.check-item { display: flex; align-items: center; gap: 10px; font-size: 13px; padding: 8px 14px; border-radius: var(--radius); }
.check-ok { background: rgba(35,209,139,0.08); color: var(--green); border: 1px solid rgba(35,209,139,0.2); }
.check-warn { background: rgba(229,192,123,0.08); color: var(--yellow); border: 1px solid rgba(229,192,123,0.2); }

.risk-results { display: flex; flex-direction: column; gap: 16px; }

.risk-score-row { display: grid; grid-template-columns: 280px 1fr; gap: 16px; }

.score-main {}
.score-label-top { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 16px; }
.score-big { display: flex; align-items: baseline; gap: 6px; margin-bottom: 12px; }
.score-number { font-size: 64px; font-weight: 800; font-family: var(--font-mono); line-height: 1; }
.score-denom { font-size: 20px; color: var(--text-muted); font-family: var(--font-mono); }

.text-critical { color: var(--red); }
.text-high { color: var(--orange); }
.text-medium { color: var(--yellow); }
.text-low { color: var(--green); }

.score-level-badge { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
.level-dot { width: 10px; height: 10px; border-radius: 50%; animation: pulse-glow 2s infinite; }
.level-text { font-size: 14px; font-weight: 600; color: var(--text-primary); }

.score-bar-wrap { margin-bottom: 16px; }
.score-bar-track { height: 6px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden; }
.score-bar-fill { height: 100%; border-radius: 3px; transition: width 1s cubic-bezier(0.22, 1, 0.36, 1); }

.score-meta { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--text-secondary); }

.section-title { font-size: 14px; font-weight: 600; margin-bottom: 16px; }

.breakdown-list { display: flex; flex-direction: column; gap: 12px; }
.breakdown-item {}
.breakdown-item-name { font-size: 12px; font-weight: 500; color: var(--text-primary); margin-bottom: 5px; }
.breakdown-item-bar-wrap { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.breakdown-item-bar { flex: 1; height: 5px; background: var(--bg-elevated); border-radius: 3px; overflow: hidden; }
.breakdown-item-fill { height: 100%; background: var(--accent); border-radius: 3px; transition: width 0.8s ease; }
.breakdown-item-score { font-size: 11px; font-family: var(--font-mono); color: var(--text-secondary); width: 36px; text-align: right; }
.breakdown-item-meta { font-size: 11px; }

.trends-row {}
.trend-card { display: flex; flex-direction: column; gap: 8px; }
.trend-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
}
.critical-icon { background: var(--red-dim); color: var(--red); border: 1px solid rgba(244,125,125,0.25); }
.orange-icon { background: var(--orange-dim); color: var(--orange); border: 1px solid rgba(232,130,58,0.25); }
.yellow-icon { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(229,192,123,0.25); }
.cyan-icon { background: var(--cyan-dim); color: var(--cyan); border: 1px solid var(--cyan-border); }

.trend-value { font-size: 24px; font-weight: 700; font-family: var(--font-mono); color: var(--text-primary); }
.trend-label { font-size: 12px; color: var(--text-secondary); }

.recs-section {}
.section-header { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.section-heading { font-size: 16px; font-weight: 700; }
.badge-accent { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }

.rec-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }

.rec-card {
  position: relative;
  overflow: hidden;
  border-top: 2px solid var(--border);
}
.rec-impact-critical { border-top-color: var(--red); }
.rec-impact-high { border-top-color: var(--orange); }
.rec-impact-medium { border-top-color: var(--yellow); }
.rec-impact-low { border-top-color: var(--green); }

.rec-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.rec-priority { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); font-weight: 600; }
.rec-badges { display: flex; align-items: center; gap: 6px; }

.effort-badge {
  font-size: 10px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 100px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-bright);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.effort-high { color: var(--red); border-color: rgba(244,125,125,0.25); background: var(--red-dim); }
.effort-medium { color: var(--yellow); border-color: rgba(229,192,123,0.25); background: var(--yellow-dim); }
.effort-low { color: var(--green); border-color: rgba(35,209,139,0.25); background: var(--green-dim); }

.rec-category { font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 6px; }
.rec-title { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; line-height: 1.4; }
.rec-desc { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }

@media (max-width: 900px) {
  .risk-score-row { grid-template-columns: 1fr; }
  .rec-list { grid-template-columns: 1fr; }
}
</style>
