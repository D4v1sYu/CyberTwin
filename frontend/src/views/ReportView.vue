<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Rapport de sécurité</h1>
        <p class="page-subtitle">Rapport complet exportable de la posture cyber</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="loadReport" :disabled="loading">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
          Actualiser
        </button>
        <button class="btn btn-primary" @click="printReport" :disabled="!report">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Imprimer ou exporter PDF
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading-report">
      <div class="skeleton" v-for="i in 4" :key="i" :style="{ height: `${80 + i * 20}px`, marginBottom: '12px' }"></div>
    </div>

    <div v-else-if="report" id="report-content" class="report-doc">
      <div class="report-cover card">
        <div class="cover-bg"></div>
        <div class="cover-content">
          <div class="cover-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z" fill="var(--accent)"/>
              <path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="cover-brand">CyberTwin</span>
          </div>
          <h1 class="cover-title">Synthèse d'analyse<br>du risque cyber</h1>
          <div class="cover-company">{{ report.company.name }}</div>
          <div class="cover-meta">
            <div class="cover-meta-item">
              <span class="meta-label">Secteur</span>
              <span class="meta-value">{{ report.company.sector }}</span>
            </div>
            <div class="cover-meta-item">
              <span class="meta-label">Date d'analyse</span>
              <span class="meta-value">{{ formatDate(report.generatedAt) }}</span>
            </div>
            <div class="cover-meta-item">
              <span class="meta-label">Score global</span>
              <span class="meta-value score-cover" :class="`text-${report.risk.level}`">{{ report.risk.score }}/100</span>
            </div>
            <div class="cover-meta-item">
              <span class="meta-label">Niveau de risque</span>
              <span class="meta-value">
                <span class="badge" :class="`badge-${report.risk.level}`">{{ report.risk.label }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="report-section card card-p">
        <div class="section-tag">Contexte</div>
        <h2 class="report-section-title">Présentation de l'entreprise</h2>
        <p class="report-intro">Ce document résume l'état de sécurité de <strong>{{ report.company.name }}</strong>, organisation du secteur <strong>{{ report.company.sector }}</strong> basée à {{ report.company.location }}. {{ report.company.description }}</p>

        <div class="company-fact-grid">
          <div class="fact-item">
            <div class="fact-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
            </div>
            <div>
              <div class="fact-value">{{ report.company.employees.toLocaleString('fr-FR') }}</div>
              <div class="fact-label">Employés</div>
            </div>
          </div>
          <div class="fact-item">
            <div class="fact-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>
            </div>
            <div>
              <div class="fact-value">{{ report.company.servers }}</div>
              <div class="fact-label">Serveurs</div>
            </div>
          </div>
          <div class="fact-item">
            <div class="fact-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <div>
              <div class="fact-value">{{ report.company.workstations }}</div>
              <div class="fact-label">Postes clients</div>
            </div>
          </div>
          <div class="fact-item">
            <div class="fact-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
            </div>
            <div>
              <div class="fact-value">{{ report.company.exposedServices.length }}</div>
              <div class="fact-label">Services Internet</div>
            </div>
          </div>
        </div>

        <div class="services-list">
          <div class="subsection-label">Services exposés</div>
          <div class="services-pills">
            <span v-for="s in report.company.exposedServices" :key="s" class="service-pill">{{ s }}</span>
          </div>
        </div>
      </div>

      <div class="report-section card card-p">
        <div class="section-tag">Actifs</div>
        <h2 class="report-section-title">Inventaire des actifs</h2>
        <p class="report-intro">{{ report.assets.length }} actifs ont été relevés dans le système d'information de {{ report.company.name }}. {{ internetFacingCount }} d'entre eux sont directement exposés sur Internet.</p>

        <div class="assets-table-report">
          <table class="rtable">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Adresse IP</th>
                <th>OS</th>
                <th>Criticité</th>
                <th>Internet</th>
                <th>Dernier patch</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="asset in report.assets" :key="asset.id">
                <td class="asset-name-cell">{{ asset.name }}</td>
                <td>{{ typeLabel(asset.type) }}</td>
                <td><span class="mono" style="font-size:12px">{{ asset.ip || '—' }}</span></td>
                <td class="text-secondary" style="font-size:12px">{{ asset.os || '—' }}</td>
                <td><span class="badge" :class="`badge-${asset.criticality}`">{{ critLabel(asset.criticality) }}</span></td>
                <td>
                  <span v-if="asset.internetFacing" class="internet-yes">Oui</span>
                  <span v-else class="text-muted">Non</span>
                </td>
                <td class="text-secondary" style="font-size:12px">{{ asset.lastPatch ? formatDate(asset.lastPatch) : 'N/A' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="report-section card card-p">
        <div class="section-tag">Constats</div>
        <h2 class="report-section-title">Vulnérabilités détectées</h2>
        <p class="report-intro">L'analyse a identifié {{ report.vulnerabilities.length }} vulnérabilités au total. {{ openVulnCount }} restent ouvertes ou en cours de traitement.</p>

        <div class="vuln-severity-summary">
          <div v-for="sev in severitySummary" :key="sev.key" class="sev-summary-item" :class="`sev-${sev.key}`">
            <div class="sev-summary-num">{{ sev.count }}</div>
            <div class="sev-summary-label">{{ sev.label }}</div>
          </div>
        </div>

        <div class="vulns-report-list">
          <div v-for="v in report.vulnerabilities.filter(v => v.status !== 'resolved')" :key="v.id" class="vuln-report-item">
            <div class="vuln-report-sev" :class="`vsev-${v.severity}`"></div>
            <div class="vuln-report-body">
              <div class="vuln-report-header">
                <span class="vuln-report-title">{{ v.title }}</span>
                <div class="vuln-report-badges">
                  <span class="badge" :class="`badge-${v.severity}`">{{ sevLabel(v.severity) }}</span>
                  <span v-if="v.cvss" class="cvss-badge">CVSS {{ v.cvss }}</span>
                  <span v-if="v.cve" class="tag" style="font-size:11px">{{ v.cve }}</span>
                </div>
              </div>
              <p class="vuln-report-desc">{{ v.description }}</p>
              <div v-if="v.asset" class="vuln-report-asset">
                Actif concerné : <strong>{{ v.asset.name }}</strong>
              </div>
              <div v-if="v.remediation" class="vuln-report-rem">
                <strong>Remédiation :</strong> {{ v.remediation }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="report-section card card-p">
        <div class="section-tag">Synthèse</div>
        <h2 class="report-section-title">Niveau de risque et score</h2>

        <div class="risk-summary-report">
          <div class="risk-score-display">
            <div class="risk-score-circle" :style="{ '--score-color': report.risk.color }">
              <svg viewBox="0 0 100 100" class="circle-svg">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bg-elevated)" stroke-width="8"/>
                <circle cx="50" cy="50" r="42" fill="none" :stroke="report.risk.color" stroke-width="8"
                  stroke-linecap="round"
                  :stroke-dasharray="`${2 * Math.PI * 42 * report.risk.score / 100} ${2 * Math.PI * 42}`"
                  stroke-dashoffset="66" transform="rotate(-90 50 50)"/>
              </svg>
              <div class="circle-inner">
                <span class="circle-score">{{ report.risk.score }}</span>
                <span class="circle-denom">/100</span>
              </div>
            </div>
            <div class="risk-score-info">
              <div class="risk-level-display">
                <div class="risk-level-dot" :style="{ background: report.risk.color }"></div>
                <span class="risk-level-label">Risque {{ report.risk.label }}</span>
              </div>
              <div class="risk-stats">
                <div class="rstat">
                  <span class="rstat-val">{{ report.risk.assetsAnalyzed }}</span>
                  <span class="rstat-label">actifs analysés</span>
                </div>
                <div class="rstat">
                  <span class="rstat-val">{{ report.risk.vulnerabilitiesFound }}</span>
                  <span class="rstat-label">vulnérabilités ouvertes</span>
                </div>
                <div class="rstat">
                  <span class="rstat-val text-critical">{{ report.risk.criticalVulnerabilities }}</span>
                  <span class="rstat-label">critiques</span>
                </div>
              </div>
              <p class="risk-context">
                Ce score de {{ report.risk.score }}/100 place {{ report.company.name }} dans la catégorie de risque <strong>{{ report.risk.label }}</strong>. {{ riskContext }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="report-section card card-p">
        <div class="section-tag">Actions</div>
        <h2 class="report-section-title">Recommandations de sécurité</h2>
        <p class="report-intro">Sur la base de l'analyse, voici les actions à lancer en priorité.</p>

        <div class="recs-report-list">
          <div v-for="(rec, idx) in report.risk.recommendations" :key="idx" class="rec-report-item">
            <div class="rec-report-num">{{ String(rec.priority).padStart(2, '0') }}</div>
            <div class="rec-report-body">
              <div class="rec-report-header">
                <h4 class="rec-report-title">{{ rec.title }}</h4>
                <div class="rec-report-badges">
                  <span class="badge" :class="`badge-${rec.impact}`">{{ impactLabel(rec.impact) }}</span>
                  <span class="effort-tag" :class="`effort-${rec.effort}`">Effort {{ effortLabel(rec.effort) }}</span>
                </div>
              </div>
              <div class="rec-category-label">{{ rec.category }}</div>
              <p class="rec-report-desc">{{ rec.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="report-footer card card-p">
        <div class="footer-inner">
          <div class="footer-logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z" fill="var(--accent)"/><path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            CyberTwin — Simulateur de Risque Cyber
          </div>
          <div class="footer-note">Rapport généré le {{ formatDatetime(report.generatedAt) }} · Ce document est confidentiel</div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
      <h3>Rapport non disponible</h3>
      <p>Lancez d'abord une analyse de risque pour générer le rapport</p>
      <router-link to="/risk" class="btn btn-primary">Aller à l'analyse</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch } from 'vue'
import { api } from '@/composables/useApi'

const activeCompany = inject('activeCompany')
const report = ref(null)
const loading = ref(true)

const internetFacingCount = computed(() => report.value?.assets.filter(a => a.internetFacing).length || 0)
const openVulnCount = computed(() => report.value?.vulnerabilities.filter(v => v.status !== 'resolved').length || 0)

const severitySummary = computed(() => {
  if (!report.value) return []
  const bySev = { critical: 0, high: 0, medium: 0, low: 0 }
  report.value.vulnerabilities.filter(v => v.status !== 'resolved').forEach(v => {
    if (bySev[v.severity] !== undefined) bySev[v.severity]++
  })
  return [
    { key: 'critical', label: 'Critiques', count: bySev.critical },
    { key: 'high', label: 'Élevées', count: bySev.high },
    { key: 'medium', label: 'Modérées', count: bySev.medium },
    { key: 'low', label: 'Faibles', count: bySev.low }
  ]
})

const riskContext = computed(() => {
  if (!report.value) return ''
  const score = report.value.risk.score
  if (score >= 70) return 'Une action immédiate est requise pour remédier aux vulnérabilités critiques et réduire significativement la surface d\'attaque.'
  if (score >= 45) return 'Des mesures correctives doivent être planifiées à court terme pour réduire l\'exposition aux risques identifiés.'
  if (score >= 20) return 'La posture de sécurité est acceptable mais plusieurs points d\'amélioration ont été identifiés.'
  return 'La posture de sécurité est satisfaisante. Maintenir les efforts de vigilance et de mise à jour.'
})

function typeLabel(t) {
  return { web_server: 'Serveur Web', database: 'Base de données', workstation: 'Poste utilisateur', router: 'Routeur', firewall: 'Pare-feu', business_app: 'Application métier' }[t] || t
}
function critLabel(c) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[c] || c }
function sevLabel(s) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[s] || s }
function impactLabel(i) { return { critical: 'Impact critique', high: 'Impact élevé', medium: 'Impact modéré', low: 'Impact faible' }[i] || i }
function effortLabel(e) { return { low: 'faible', medium: 'moyen', high: 'élevé' }[e] || e }
function formatDate(d) { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) }
function formatDatetime(d) { return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }

function printReport() {
  window.print()
}

async function loadReport() {
  loading.value = true
  try {
    report.value = await api.report.get(activeCompany?.value?.id)
  } catch {
    report.value = null
  } finally {
    loading.value = false
  }
}

watch(() => activeCompany?.value?.id, loadReport)
onMounted(loadReport)
</script>

<style scoped>
.header-actions { display: flex; gap: 8px; }

.loading-report { padding: 20px 0; }

.report-doc {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.report-cover {
  position: relative;
  overflow: hidden;
  padding: 0;
  min-height: 280px;
}
.cover-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(124,92,191,0.15) 0%, rgba(33,212,253,0.05) 50%, transparent 80%);
  pointer-events: none;
}
.cover-bg::after {
  content: '';
  position: absolute;
  right: -60px;
  top: -60px;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(124,92,191,0.08) 0%, transparent 70%);
  border-radius: 50%;
}
.cover-content { position: relative; padding: 40px; }

.cover-logo { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700; color: var(--text-secondary); margin-bottom: 28px; }
.cover-brand { font-family: var(--font-sans); }

.cover-title { font-size: 32px; font-weight: 800; line-height: 1.2; color: var(--text-primary); margin-bottom: 8px; letter-spacing: -0.02em; }
.cover-company { font-size: 18px; color: var(--accent-bright); font-weight: 600; margin-bottom: 28px; }

.cover-meta { display: flex; gap: 32px; flex-wrap: wrap; }
.cover-meta-item { display: flex; flex-direction: column; gap: 4px; }
.meta-label { font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.meta-value { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.score-cover { font-size: 18px; font-family: var(--font-mono); font-weight: 800; }
.text-critical { color: var(--red); }
.text-high { color: var(--orange); }
.text-medium { color: var(--yellow); }
.text-low { color: var(--green); }

.report-section { position: relative; }
.section-tag {
  position: absolute;
  top: 20px;
  right: 20px;
  font-size: 48px;
  font-weight: 900;
  font-family: var(--font-mono);
  color: var(--bg-elevated);
  line-height: 1;
  pointer-events: none;
  user-select: none;
}
.report-section-title { font-size: 18px; font-weight: 700; margin-bottom: 12px; }
.report-intro { font-size: 13px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 20px; }

.company-fact-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
.fact-item { display: flex; align-items: center; gap: 12px; padding: 14px; background: var(--bg-elevated); border-radius: var(--radius); border: 1px solid var(--border); }
.fact-icon { color: var(--accent-bright); opacity: 0.8; flex-shrink: 0; }
.fact-value { font-size: 22px; font-weight: 700; font-family: var(--font-mono); color: var(--text-primary); }
.fact-label { font-size: 11px; color: var(--text-secondary); }

.subsection-label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; }
.services-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.service-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-bright);
  border-radius: 100px;
  font-size: 12px;
  font-family: var(--font-mono);
  color: var(--cyan);
}

.assets-table-report { overflow-x: auto; }
.rtable { width: 100%; border-collapse: collapse; }
.rtable th {
  padding: 8px 14px;
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
.rtable td { padding: 9px 14px; border-bottom: 1px solid var(--border); font-size: 13px; vertical-align: middle; }
.rtable tr:last-child td { border-bottom: none; }
.rtable tr:hover td { background: var(--bg-elevated); }
.asset-name-cell { font-weight: 500; color: var(--text-primary); }
.internet-yes { color: var(--cyan); font-weight: 600; font-size: 12px; }

.vuln-severity-summary { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
.sev-summary-item { flex: 1; min-width: 90px; padding: 14px; background: var(--bg-elevated); border-radius: var(--radius); border: 1px solid var(--border); text-align: center; }
.sev-summary-num { font-size: 28px; font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px; }
.sev-summary-label { font-size: 11px; color: var(--text-secondary); }
.sev-critical .sev-summary-num { color: var(--red); }
.sev-high .sev-summary-num { color: var(--orange); }
.sev-medium .sev-summary-num { color: var(--yellow); }
.sev-low .sev-summary-num { color: var(--green); }

.vulns-report-list { display: flex; flex-direction: column; gap: 4px; }
.vuln-report-item { display: flex; overflow: hidden; background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius); }
.vuln-report-sev { width: 4px; flex-shrink: 0; }
.vsev-critical { background: var(--red); }
.vsev-high { background: var(--orange); }
.vsev-medium { background: var(--yellow); }
.vsev-low { background: var(--green); }
.vuln-report-body { flex: 1; padding: 12px 16px; }
.vuln-report-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
.vuln-report-title { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.vuln-report-badges { display: flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; }
.cvss-badge { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); padding: 2px 6px; background: var(--bg-surface); border-radius: 4px; border: 1px solid var(--border); }
.vuln-report-desc { font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px; }
.vuln-report-asset { font-size: 11px; color: var(--text-muted); margin-bottom: 6px; }
.vuln-report-rem { font-size: 12px; color: var(--green); background: rgba(35,209,139,0.06); border: 1px solid rgba(35,209,139,0.15); border-radius: var(--radius-sm); padding: 7px 10px; line-height: 1.5; }

.risk-summary-report {}
.risk-score-display { display: flex; align-items: center; gap: 40px; flex-wrap: wrap; }
.risk-score-circle { position: relative; width: 140px; height: 140px; flex-shrink: 0; }
.circle-svg { width: 140px; height: 140px; }
.circle-inner { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.circle-score { font-size: 34px; font-weight: 800; font-family: var(--font-mono); color: var(--text-primary); line-height: 1; }
.circle-denom { font-size: 12px; color: var(--text-muted); font-family: var(--font-mono); }
.risk-score-info { flex: 1; }
.risk-level-display { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.risk-level-dot { width: 12px; height: 12px; border-radius: 50%; }
.risk-level-label { font-size: 18px; font-weight: 700; color: var(--text-primary); }
.risk-stats { display: flex; gap: 24px; margin-bottom: 16px; flex-wrap: wrap; }
.rstat { display: flex; flex-direction: column; gap: 2px; }
.rstat-val { font-size: 22px; font-weight: 700; font-family: var(--font-mono); color: var(--text-primary); }
.rstat-label { font-size: 11px; color: var(--text-secondary); }
.risk-context { font-size: 13px; color: var(--text-secondary); line-height: 1.6; max-width: 480px; }

.recs-report-list { display: flex; flex-direction: column; gap: 8px; }
.rec-report-item { display: flex; gap: 16px; padding: 16px; background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius); }
.rec-report-num { font-size: 24px; font-weight: 800; font-family: var(--font-mono); color: var(--border-bright); flex-shrink: 0; width: 40px; padding-top: 2px; }
.rec-report-body { flex: 1; }
.rec-report-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 4px; flex-wrap: wrap; }
.rec-report-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.rec-report-badges { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.rec-category-label { font-size: 11px; color: var(--text-muted); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 6px; }
.rec-report-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }

.effort-tag {
  font-size: 10px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 100px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bright);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.effort-high { color: var(--red); }
.effort-medium { color: var(--yellow); }
.effort-low { color: var(--green); }

.report-footer { }
.footer-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
.footer-logo { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); font-weight: 600; }
.footer-note { font-size: 11px; color: var(--text-muted); }

@media print {
  :global(body) { background: #fff !important; color: #111 !important; }
  :global(.sidebar), :global(.topbar), .header-actions { display: none !important; }
  :global(.main-area) { margin-left: 0 !important; }
  :global(.content) { padding: 0 !important; }
  .report-doc { gap: 24px; }
  .report-cover, .report-section, .report-footer {
    background: #fff !important;
    border: 1px solid #e0e0e0 !important;
    break-inside: avoid;
  }
  :global(*) { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
}
</style>
