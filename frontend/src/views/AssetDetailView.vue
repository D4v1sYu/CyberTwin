<template>
  <div>
    <div class="page-header">
      <div class="back-header">
        <router-link to="/assets" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Retour aux actifs
        </router-link>
        <h1 class="page-title">{{ asset?.name || '…' }}</h1>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="skeleton" style="height: 140px; margin-bottom: 16px;"></div>
      <div class="grid-3">
        <div class="skeleton" style="height: 200px;"></div>
        <div class="skeleton" style="height: 200px; grid-column: span 2;"></div>
      </div>
    </div>

    <template v-else-if="asset">
      <div class="detail-hero card card-p">
        <div class="detail-hero-inner">
          <div class="detail-type-icon" :class="`type-icon-${asset.type}`">
            <span v-html="typeIcon(asset.type)"></span>
          </div>
          <div class="detail-info">
            <h2 class="detail-name">{{ asset.name }}</h2>
            <div class="detail-badges">
              <span class="badge" :class="`badge-${asset.criticality}`">{{ critLabel(asset.criticality) }}</span>
              <span class="tag">{{ typeLabel(asset.type) }}</span>
              <span v-if="asset.internetFacing" class="internet-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
                Exposé Internet
              </span>
            </div>
            <p v-if="asset.notes" class="detail-notes">{{ asset.notes }}</p>
          </div>
          <div class="detail-meta-grid">
            <div class="meta-item">
              <div class="meta-label">Adresse IP</div>
              <div class="meta-value mono">{{ asset.ip || '—' }}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Système</div>
              <div class="meta-value">{{ asset.os || '—' }}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Dernier patch</div>
              <div class="meta-value" :class="patchStatus(asset.lastPatch).class">{{ asset.lastPatch ? formatDate(asset.lastPatch) : '—' }}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Ajouté le</div>
              <div class="meta-value">{{ formatDate(asset.createdAt) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="card card-p vuln-count-card">
          <div class="vuln-count-header">
            <h3 class="card-title">Vulnérabilités liées</h3>
            <button class="btn btn-primary btn-sm" @click="showVulnModal = true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Ajouter
            </button>
          </div>
          <div class="vuln-stat">
            <span class="vuln-count-num" :class="assetVulns.length > 0 ? 'text-red' : 'text-green'">{{ assetVulns.length }}</span>
            <span class="vuln-count-label">vulnérabilité{{ assetVulns.length > 1 ? 's' : '' }} détectée{{ assetVulns.length > 1 ? 's' : '' }}</span>
          </div>
          <div class="vuln-sev-summary" v-if="assetVulns.length">
            <div v-for="sev in ['critical','high','medium','low']" :key="sev" class="sev-count-item" v-show="countBySev[sev] > 0">
              <div class="sev-dot" :class="`sev-dot-${sev}`"></div>
              <span class="sev-count-num">{{ countBySev[sev] }}</span>
              <span class="sev-count-label">{{ sevLabel(sev) }}</span>
            </div>
          </div>
        </div>

        <div class="card vuln-list-card">
          <div class="vuln-list-header card-p" style="padding-bottom: 0">
            <h3 class="card-title">Détail des vulnérabilités</h3>
          </div>
          <div v-if="assetVulns.length" class="vuln-detail-list">
            <div v-for="v in assetVulns" :key="v.id" class="vuln-detail-row">
              <div class="vuln-sev-indicator" :class="`sev-${v.severity}`"></div>
              <div class="vuln-detail-body">
                <div class="vuln-detail-top">
                  <span class="vuln-detail-title">{{ v.title }}</span>
                  <div class="vuln-detail-badges">
                    <span class="badge" :class="`badge-${v.severity}`">{{ sevLabel(v.severity) }}</span>
                    <span class="badge" :class="`badge-${v.status}`">{{ statusLabel(v.status) }}</span>
                    <span v-if="v.cvss" class="cvss-badge">CVSS {{ v.cvss }}</span>
                    <span v-if="v.cve" class="tag">{{ v.cve }}</span>
                  </div>
                </div>
                <p class="vuln-detail-desc">{{ v.description }}</p>
                <div v-if="v.remediation" class="vuln-remediation">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>
                  {{ v.remediation }}
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 6L9 17l-5-5"/></svg></div>
            <h3>Aucune vulnérabilité</h3>
            <p>Cet actif ne présente aucune vulnérabilité connue</p>
          </div>
        </div>
      </div>
    </template>

    <transition name="fade">
      <div v-if="showVulnModal" class="modal-overlay" @click.self="showVulnModal = false">
        <div class="modal card">
          <div class="modal-header">
            <h3>Ajouter une vulnérabilité</h3>
            <button class="btn btn-ghost btn-icon" @click="showVulnModal = false">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="label">Titre *</label>
              <input v-model="vulnForm.title" class="input-field" placeholder="Ex: Mot de passe faible" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="label">Type</label>
                <select v-model="vulnForm.type" class="input-field">
                  <option value="outdated_software">Logiciel obsolète</option>
                  <option value="weak_password">Mot de passe faible</option>
                  <option value="exposed_port">Port exposé</option>
                  <option value="no_backup">Absence de sauvegarde</option>
                  <option value="misconfiguration">Mauvaise configuration</option>
                  <option value="other">Autre</option>
                </select>
              </div>
              <div class="form-group">
                <label class="label">Sévérité *</label>
                <select v-model="vulnForm.severity" class="input-field">
                  <option value="critical">Critique</option>
                  <option value="high">Élevé</option>
                  <option value="medium">Modéré</option>
                  <option value="low">Faible</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="label">CVSS Score</label>
                <input v-model.number="vulnForm.cvss" type="number" step="0.1" min="0" max="10" class="input-field" placeholder="7.5" />
              </div>
              <div class="form-group">
                <label class="label">CVE</label>
                <input v-model="vulnForm.cve" class="input-field" placeholder="CVE-2024-XXXX" />
              </div>
            </div>
            <div class="form-group">
              <label class="label">Description</label>
              <textarea v-model="vulnForm.description" class="input-field" rows="2" placeholder="Décrivez la vulnérabilité…"></textarea>
            </div>
            <div class="form-group">
              <label class="label">Remédiation</label>
              <textarea v-model="vulnForm.remediation" class="input-field" rows="2" placeholder="Comment corriger cette vulnérabilité…"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" @click="showVulnModal = false">Annuler</button>
            <button class="btn btn-primary" @click="addVuln" :disabled="submitting">Ajouter</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/composables/useApi'

const route = useRoute()
const showToast = inject('showToast')

const asset = ref(null)
const loading = ref(true)
const showVulnModal = ref(false)
const submitting = ref(false)
const vulnForm = ref({ title: '', type: 'outdated_software', severity: 'high', cvss: null, cve: '', description: '', remediation: '' })

const assetVulns = computed(() => asset.value?.vulnerabilities || [])
const countBySev = computed(() => {
  const m = { critical: 0, high: 0, medium: 0, low: 0 }
  assetVulns.value.forEach(v => { if (m[v.severity] !== undefined) m[v.severity]++ })
  return m
})

function typeLabel(t) {
  return { web_server: 'Serveur Web', database: 'Base de données', workstation: 'Poste utilisateur', router: 'Routeur', firewall: 'Pare-feu', business_app: 'Application métier' }[t] || t
}
function critLabel(c) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[c] || c }
function sevLabel(s) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[s] || s }
function statusLabel(s) { return { open: 'Ouvert', in_progress: 'En cours', resolved: 'Résolu' }[s] || s }
function formatDate(d) { return new Date(d).toLocaleDateString('fr-FR') }

function patchStatus(d) {
  if (!d) return { class: 'text-muted' }
  const months = (Date.now() - new Date(d).getTime()) / (1000 * 60 * 60 * 24 * 30)
  if (months > 6) return { class: 'text-critical' }
  if (months > 3) return { class: 'text-medium' }
  return { class: 'text-low' }
}

function typeIcon(type) {
  const m = {
    web_server: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>`,
    database: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
    workstation: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    router: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="9" width="20" height="10" rx="2"/><circle cx="6" cy="14" r="1" fill="currentColor"/><circle cx="10" cy="14" r="1" fill="currentColor"/><path d="M12 3v6M8 5l4-2 4 2"/></svg>`,
    firewall: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>`,
    business_app: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`
  }
  return m[type] || ''
}

async function addVuln() {
  if (!vulnForm.value.title?.trim()) return showToast('Le titre est obligatoire', 'error')
  submitting.value = true
  try {
    const vuln = await api.vulnerabilities.create({
      ...vulnForm.value,
      assetId: asset.value.id,
      companyId: asset.value.companyId
    })
    asset.value.vulnerabilities = asset.value.vulnerabilities || []
    asset.value.vulnerabilities.unshift(vuln)
    asset.value = await api.assets.get(route.params.id)
    showVulnModal.value = false
    vulnForm.value = { title: '', type: 'outdated_software', severity: 'high', cvss: null, cve: '', description: '', remediation: '' }
    showToast('Vulnérabilité ajoutée', 'success')
  } catch (e) {
    showToast(e.message, 'error')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    asset.value = await api.assets.get(route.params.id)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.back-header { display: flex; flex-direction: column; gap: 8px; }
.back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); transition: color var(--transition); }
.back-link:hover { color: var(--accent-bright); }

.detail-hero { margin-bottom: 16px; }
.detail-hero-inner { display: grid; grid-template-columns: auto 1fr auto; gap: 20px; align-items: start; }

.detail-type-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.type-icon-web_server { background: var(--cyan-dim); color: var(--cyan); border: 1px solid var(--cyan-border); }
.type-icon-database { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
.type-icon-workstation { background: var(--green-dim); color: var(--green); border: 1px solid rgba(35,209,139,0.25); }
.type-icon-router { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(229,192,123,0.25); }
.type-icon-firewall { background: var(--orange-dim); color: var(--orange); border: 1px solid rgba(232,130,58,0.25); }
.type-icon-business_app { background: var(--red-dim); color: var(--red); border: 1px solid rgba(244,125,125,0.25); }

.detail-name { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.detail-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.internet-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: var(--cyan); background: var(--cyan-dim); border: 1px solid var(--cyan-border); padding: 2px 8px; border-radius: 100px; }
.detail-notes { font-size: 13px; color: var(--text-secondary); }

.detail-meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; }
.meta-item {}
.meta-label { font-size: 11px; color: var(--text-muted); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 3px; }
.meta-value { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.text-red { color: var(--red); }
.text-green { color: var(--green); }

.detail-grid { display: grid; grid-template-columns: 260px 1fr; gap: 16px; }

.vuln-count-card {}
.vuln-count-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.card-title { font-size: 14px; font-weight: 600; }
.vuln-stat { margin-bottom: 16px; }
.vuln-count-num { font-size: 40px; font-weight: 800; font-family: var(--font-mono); }
.vuln-count-label { display: block; font-size: 12px; color: var(--text-secondary); margin-top: 2px; }

.vuln-sev-summary { display: flex; flex-direction: column; gap: 10px; }
.sev-count-item { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.sev-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.sev-dot-critical { background: var(--red); }
.sev-dot-high { background: var(--orange); }
.sev-dot-medium { background: var(--yellow); }
.sev-dot-low { background: var(--green); }
.sev-count-num { font-weight: 700; font-family: var(--font-mono); color: var(--text-primary); min-width: 18px; }
.sev-count-label { color: var(--text-secondary); }

.vuln-list-card {}
.vuln-list-header { padding-bottom: 0 !important; }
.vuln-detail-list { padding: 8px 0; }

.vuln-detail-row {
  display: flex;
  gap: 0;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  transition: background var(--transition);
}
.vuln-detail-row:last-child { border-bottom: none; }
.vuln-detail-row:hover { background: var(--bg-elevated); }

.vuln-sev-indicator { width: 3px; border-radius: 2px; margin-right: 14px; flex-shrink: 0; }
.sev-critical { background: var(--red); }
.sev-high { background: var(--orange); }
.sev-medium { background: var(--yellow); }
.sev-low { background: var(--green); }

.vuln-detail-body { flex: 1; min-width: 0; }
.vuln-detail-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; flex-wrap: wrap; }
.vuln-detail-title { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.vuln-detail-badges { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
.cvss-badge { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); padding: 2px 6px; background: var(--bg-elevated); border-radius: 4px; border: 1px solid var(--border); }
.vuln-detail-desc { font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px; }
.vuln-remediation {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12px;
  color: var(--green);
  background: var(--green-dim);
  border: 1px solid rgba(35,209,139,0.2);
  border-radius: var(--radius-sm);
  padding: 7px 10px;
  line-height: 1.4;
}
.vuln-remediation svg { flex-shrink: 0; margin-top: 1px; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal { width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid var(--border); }
.modal-header h3 { font-size: 15px; font-weight: 600; }
.modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 24px 20px; border-top: 1px solid var(--border); }
</style>
