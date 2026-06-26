<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Vulnérabilités</h1>
        <p class="page-subtitle">Registre des failles de sécurité identifiées</p>
      </div>
      <button class="btn btn-primary" @click="openAddModal">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Nouvelle vulnérabilité
      </button>
    </div>

    <div class="summary-chips">
      <button class="summary-chip" :class="{ active: !filterSeverity }" @click="filterSeverity = ''">
        Toutes <span class="chip-count">{{ store.vulnerabilities.length }}</span>
      </button>
      <button v-for="sev in severities" :key="sev.key" class="summary-chip" :class="[`chip-${sev.key}`, { active: filterSeverity === sev.key }]" @click="filterSeverity = filterSeverity === sev.key ? '' : sev.key">
        {{ sev.label }} <span class="chip-count">{{ store.bySeverity[sev.key] }}</span>
      </button>
    </div>

    <div class="filters-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="search" class="input-field search-input" placeholder="Rechercher (titre, CVE…)" @input="debouncedFetch" />
      </div>
      <select v-model="filterStatus" class="input-field filter-select" @change="fetchAll">
        <option value="">Tous les statuts</option>
        <option value="open">Ouvert</option>
        <option value="in_progress">En cours</option>
        <option value="resolved">Résolu</option>
      </select>
    </div>

    <div v-if="store.loading">
      <div class="skeleton" v-for="i in 5" :key="i" style="height:80px; margin-bottom:4px; border-radius:8px;"></div>
    </div>

    <div v-else-if="filtered.length" class="vuln-list">
      <div v-for="group in groupedVulnerabilities" :key="group.assetName" class="vuln-group">
        <div class="vuln-group-header">
          <h2>{{ group.assetName }}</h2>
          <span class="group-count">{{ group.items.length }} vulnérabilité(s)</span>
        </div>
        <div v-for="v in group.items" :key="v.id" class="vuln-item card">
          <div class="vuln-sev-bar" :class="`sev-bar-${v.severity}`"></div>
          <div class="vuln-content">
            <div class="vuln-top">
              <div class="vuln-title-row">
                <h3 class="vuln-title">{{ v.title }}</h3>
                <div class="vuln-badges">
                  <span class="badge" :class="`badge-${v.severity}`">{{ sevLabel(v.severity) }}</span>
                  <span class="badge" :class="`badge-${v.status}`">{{ statusLabel(v.status) }}</span>
                  <span v-if="v.cvss" class="cvss-badge">CVSS {{ v.cvss }}</span>
                  <span v-if="v.cve" class="tag">{{ v.cve }}</span>
                </div>
              </div>
              <div class="vuln-actions">
                <select class="status-select" :value="v.status" @change="updateStatus(v, $event.target.value)">
                  <option value="open">Ouvert</option>
                  <option value="in_progress">En cours</option>
                  <option value="resolved">Résolu</option>
                </select>
                <button class="btn btn-ghost btn-icon btn-sm" @click="editVuln(v)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn btn-danger btn-icon btn-sm" @click="deleteTarget = v">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
                </button>
              </div>
            </div>
            <div class="vuln-body">
              <div class="vuln-meta">
                <span v-if="v.asset" class="asset-link" @click="goToAsset(v.asset.id)">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>
                  {{ v.asset.name }}
                </span>
                <span v-else class="text-muted" style="font-size:12px">Actif non lié</span>
                <span class="vuln-date">Découverte : {{ formatDate(v.discoveredAt) }}</span>
              </div>
              <p class="vuln-desc">{{ v.description }}</p>
              <div v-if="v.remediation" class="vuln-rem">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>
                {{ v.remediation }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
      <h3>Aucune vulnérabilité</h3>
      <p>{{ search || filterSeverity || filterStatus ? 'Aucun résultat pour ces filtres' : 'Aucune vulnérabilité enregistrée pour le moment' }}</p>
    </div>

    <transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal card">
          <div class="modal-header">
            <h3>{{ editingVuln ? 'Modifier la vulnérabilité' : 'Nouvelle vulnérabilité' }}</h3>
            <button class="btn btn-ghost btn-icon" @click="closeModal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="label">Titre *</label>
              <input v-model="form.title" class="input-field" placeholder="Ex: Injection SQL dans le formulaire de connexion" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="label">Type</label>
                <select v-model="form.type" class="input-field">
                  <option value="outdated_software">Logiciel obsolète</option>
                  <option value="weak_password">Mot de passe faible</option>
                  <option value="exposed_port">Port exposé / Injection</option>
                  <option value="no_backup">Absence de sauvegarde</option>
                  <option value="misconfiguration">Mauvaise configuration</option>
                  <option value="other">Autre</option>
                </select>
              </div>
              <div class="form-group">
                <label class="label">Sévérité *</label>
                <select v-model="form.severity" class="input-field">
                  <option value="critical">Critique</option>
                  <option value="high">Élevé</option>
                  <option value="medium">Modéré</option>
                  <option value="low">Faible</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="label">Score CVSS</label>
                <input v-model.number="form.cvss" type="number" step="0.1" min="0" max="10" class="input-field" placeholder="9.1" />
              </div>
              <div class="form-group">
                <label class="label">CVE</label>
                <input v-model="form.cve" class="input-field" placeholder="CVE-2024-XXXX" />
              </div>
            </div>
            <div class="form-group">
              <label class="label">Actif concerné</label>
              <select v-model="form.assetId" class="input-field">
                <option value="">— Actif non spécifié —</option>
                <option v-for="a in assets" :key="a.id" :value="a.id">{{ a.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="label">Description</label>
              <textarea v-model="form.description" class="input-field" rows="3" placeholder="Détaillez l'impact et les conditions d'exploitation…"></textarea>
            </div>
            <div class="form-group">
              <label class="label">Plan de remédiation</label>
              <textarea v-model="form.remediation" class="input-field" rows="2" placeholder="Étapes pour corriger cette vulnérabilité…"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" @click="closeModal">Annuler</button>
            <button class="btn btn-primary" @click="submitForm" :disabled="submitting">
              {{ submitting ? 'Enregistrement…' : (editingVuln ? 'Mettre à jour' : 'Ajouter') }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
        <div class="modal modal-sm card">
          <div class="modal-header"><h3>Supprimer la vulnérabilité</h3></div>
          <div class="modal-body">
            <p style="color:var(--text-secondary);font-size:13px">Voulez-vous vraiment supprimer <strong>{{ deleteTarget.title }}</strong> ?</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" @click="deleteTarget = null">Annuler</button>
            <button class="btn btn-danger" @click="doDelete" :disabled="submitting">Supprimer</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useVulnerabilitiesStore, useAssetsStore } from '@/stores'

const store = useVulnerabilitiesStore()
const assetsStore = useAssetsStore()
const router = useRouter()
const showToast = inject('showToast')
const activeCompany = inject('activeCompany')

const showModal = ref(false)
const editingVuln = ref(null)
const deleteTarget = ref(null)
const submitting = ref(false)
const search = ref('')
const filterSeverity = ref('')
const filterStatus = ref('')

const assets = computed(() => assetsStore.assets)

const defaultForm = () => ({ title: '', type: 'outdated_software', severity: 'high', cvss: null, cve: '', assetId: '', description: '', remediation: '' })
const form = ref(defaultForm())

const severities = [
  { key: 'critical', label: 'Critique' },
  { key: 'high', label: 'Élevé' },
  { key: 'medium', label: 'Modéré' },
  { key: 'low', label: 'Faible' }
]

const filtered = computed(() => {
  let list = store.vulnerabilities
  if (filterSeverity.value) list = list.filter(v => v.severity === filterSeverity.value)
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(v => v.title.toLowerCase().includes(q) || (v.cve && v.cve.toLowerCase().includes(q)) || v.description.toLowerCase().includes(q))
  }
  return [...list].sort((a, b) => {
    const assetA = a.asset?.name || 'Actif non lié'
    const assetB = b.asset?.name || 'Actif non lié'
    if (assetA < assetB) return -1
    if (assetA > assetB) return 1
    return b.severity.localeCompare(a.severity)
  })
})

const groupedVulnerabilities = computed(() => {
  const groups = {}
  filtered.value.forEach(v => {
    const key = v.asset?.id || 'unlinked'
    const name = v.asset?.name || 'Actif non lié'
    if (!groups[key]) groups[key] = { assetName: name, items: [] }
    groups[key].items.push(v)
  })
  return Object.values(groups)
})

let dt = null
function debouncedFetch() {
  clearTimeout(dt)
  dt = setTimeout(fetchAll, 300)
}

async function fetchAll() {
  const params = {}
  if (activeCompany?.value?.id) params.companyId = activeCompany.value.id
  if (filterStatus.value) params.status = filterStatus.value
  if (search.value) params.search = search.value
  await store.fetchAll(params)
}

function sevLabel(s) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[s] || s }
function statusLabel(s) { return { open: 'Ouvert', in_progress: 'En cours', resolved: 'Résolu' }[s] || s }
function formatDate(d) { return new Date(d).toLocaleDateString('fr-FR') }

function openAddModal() { form.value = defaultForm(); showModal.value = true }
function editVuln(v) { editingVuln.value = v; form.value = { ...v, assetId: v.assetId || '' }; showModal.value = true }
function closeModal() { showModal.value = false; editingVuln.value = null; form.value = defaultForm() }

function goToAsset(id) { router.push(`/assets/${id}`) }

async function updateStatus(v, status) {
  try {
    await store.update(v.id, { status })
    showToast('Statut mis à jour', 'success')
  } catch (e) { showToast(e.message, 'error') }
}

async function submitForm() {
  if (!form.value.title?.trim()) return showToast('Le titre est obligatoire', 'error')
  submitting.value = true
  try {
    const data = { ...form.value, assetId: form.value.assetId || null }
    if (editingVuln.value) {
      await store.update(editingVuln.value.id, data)
      showToast('Vulnérabilité mise à jour', 'success')
    } else {
      await store.create({ ...data, companyId: activeCompany?.value?.id })
      showToast('Vulnérabilité ajoutée', 'success')
    }
    closeModal()
  } catch (e) {
    showToast(e.message, 'error')
  } finally {
    submitting.value = false
  }
}

async function doDelete() {
  submitting.value = true
  try {
    await store.remove(deleteTarget.value.id)
    showToast('Vulnérabilité supprimée', 'success')
    deleteTarget.value = null
  } catch (e) { showToast(e.message, 'error') }
  finally { submitting.value = false }
}

watch(() => activeCompany?.value?.id, () => { fetchAll(); assetsStore.fetchAll({ companyId: activeCompany?.value?.id }) })
onMounted(async () => {
  await Promise.all([fetchAll(), assetsStore.fetchAll({ companyId: activeCompany?.value?.id })])
})
</script>

<style scoped>
.summary-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }

.summary-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 100px;
  font-size: 12px;
  font-weight: 500;
  background: var(--bg-elevated);
  border: 1px solid var(--border-bright);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition);
}
.summary-chip:hover, .summary-chip.active { border-color: var(--text-muted); color: var(--text-primary); background: var(--bg-hover); }
.chip-critical.active { border-color: rgba(244,125,125,0.5); color: var(--red); background: var(--red-dim); }
.chip-high.active { border-color: rgba(232,130,58,0.4); color: var(--orange); background: var(--orange-dim); }
.chip-medium.active { border-color: rgba(229,192,123,0.4); color: var(--yellow); background: var(--yellow-dim); }
.chip-low.active { border-color: rgba(35,209,139,0.35); color: var(--green); background: var(--green-dim); }
.chip-count { font-family: var(--font-mono); font-size: 11px; }

.filters-bar { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.search-wrap { position: relative; flex: 1; min-width: 200px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
.search-input { padding-left: 32px; }
.filter-select { width: 180px; }

.vuln-list { display: flex; flex-direction: column; gap: 4px; }

.vuln-item {
  display: flex;
  overflow: hidden;
  transition: border-color var(--transition), transform var(--transition);
}
.vuln-item:hover { border-color: var(--border-bright); transform: translateX(2px); }

.vuln-sev-bar { width: 4px; flex-shrink: 0; }
.sev-bar-critical { background: var(--red); }
.sev-bar-high { background: var(--orange); }
.sev-bar-medium { background: var(--yellow); }
.sev-bar-low { background: var(--green); }

.vuln-content { flex: 1; padding: 14px 18px; }

.vuln-top { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
.vuln-title-row { flex: 1; }
.vuln-title { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; }
.vuln-badges { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.cvss-badge { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); padding: 2px 6px; background: var(--bg-elevated); border-radius: 4px; border: 1px solid var(--border); }

.vuln-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.status-select {
  padding: 4px 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 11px;
  cursor: pointer;
  outline: none;
  transition: border-color var(--transition);
}
.status-select:hover { border-color: var(--text-muted); }

.vuln-body {}
.vuln-meta { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
.asset-link { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--accent-bright); cursor: pointer; transition: color var(--transition); }
.asset-link:hover { color: var(--cyan); }
.vuln-date { font-size: 11px; color: var(--text-muted); margin-left: auto; }
.vuln-desc { font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px; }
.vuln-rem {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12px;
  color: var(--green);
  background: var(--green-dim);
  border: 1px solid rgba(35,209,139,0.2);
  border-radius: var(--radius-sm);
  padding: 7px 10px;
}
.vuln-rem svg { flex-shrink: 0; margin-top: 1px; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal { width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; }
.modal-sm { max-width: 400px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid var(--border); }
.modal-header h3 { font-size: 15px; font-weight: 600; }
.modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 24px 20px; border-top: 1px solid var(--border); }
</style>
