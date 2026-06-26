<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Actifs informatiques</h1>
        <p class="page-subtitle">Inventaire des ressources du système d'information</p>
      </div>
      <button class="btn btn-primary" @click="showModal = true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Nouvel actif
      </button>
    </div>

    <div class="filters-bar">
      <div class="search-wrap">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="search" class="input-field search-input" placeholder="Rechercher un actif…" @input="debouncedFetch" />
      </div>
      <select v-model="filterType" class="input-field filter-select" @change="fetchAssets">
        <option value="">Tous les types</option>
        <option v-for="t in assetTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
      </select>
      <select v-model="filterCriticality" class="input-field filter-select" @change="fetchAssets">
        <option value="">Toutes les criticités</option>
        <option value="critical">Critique</option>
        <option value="high">Élevé</option>
        <option value="medium">Modéré</option>
        <option value="low">Faible</option>
      </select>
      <div class="view-toggle">
        <button class="toggle-btn" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
        </button>
        <button class="toggle-btn" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
        </button>
      </div>
    </div>

    <div v-if="store.loading" class="grid-3">
      <div v-for="i in 6" :key="i" class="skeleton" style="height: 160px;"></div>
    </div>

    <template v-else-if="store.assets.length">
      <div v-if="viewMode === 'grid'" class="grid-3 assets-grid">
        <div v-for="asset in store.assets" :key="asset.id" class="asset-card card" @click="goToDetail(asset.id)">
          <div class="asset-card-header">
            <div class="asset-type-badge" :class="`type-${asset.type}`">
              <span v-html="typeIcon(asset.type)"></span>
            </div>
            <div class="asset-card-actions" @click.stop>
              <button class="btn btn-ghost btn-icon btn-sm" @click="editAsset(asset)" title="Modifier">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn btn-danger btn-icon btn-sm" @click="confirmDelete(asset)" title="Supprimer">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              </button>
            </div>
          </div>
          <div class="asset-card-body">
            <h4 class="asset-name">{{ asset.name }}</h4>
            <div class="asset-meta">
              <span v-if="asset.ip" class="tag">{{ asset.ip }}</span>
              <span v-if="asset.os" class="text-muted" style="font-size:11px">{{ asset.os }}</span>
            </div>
            <p v-if="asset.notes" class="asset-notes">{{ asset.notes }}</p>
          </div>
          <div class="asset-card-footer">
            <span class="badge" :class="`badge-${asset.criticality}`">{{ critLabel(asset.criticality) }}</span>
            <span v-if="asset.internetFacing" class="internet-badge">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
              Exposé
            </span>
            <span v-if="asset.lastPatch" class="patch-info">Patch : {{ formatDate(asset.lastPatch) }}</span>
          </div>
        </div>
      </div>

      <div v-else class="asset-table card">
        <table class="table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Type</th>
              <th>IP</th>
              <th>OS</th>
              <th>Criticité</th>
              <th>Internet</th>
              <th>Dernier patch</th>
              <th style="width:90px"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="asset in store.assets" :key="asset.id" @click="goToDetail(asset.id)" class="table-row">
              <td class="table-name">{{ asset.name }}</td>
              <td><span class="type-label">{{ typeLabel(asset.type) }}</span></td>
              <td><span class="tag">{{ asset.ip || '—' }}</span></td>
              <td class="text-secondary" style="font-size:12px">{{ asset.os || '—' }}</td>
              <td><span class="badge" :class="`badge-${asset.criticality}`">{{ critLabel(asset.criticality) }}</span></td>
              <td>
                <span v-if="asset.internetFacing" class="internet-badge-small">Oui</span>
                <span v-else class="text-muted">Non</span>
              </td>
              <td class="text-muted" style="font-size:12px">{{ asset.lastPatch ? formatDate(asset.lastPatch) : '—' }}</td>
              <td @click.stop>
                <div class="table-actions">
                  <button class="btn btn-ghost btn-icon btn-sm" @click="editAsset(asset)">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-icon btn-sm" @click="confirmDelete(asset)">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <div v-else class="empty-state">
      <div class="empty-state-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="12" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/></svg></div>
      <h3>Aucun actif trouvé</h3>
      <p>Commencez par ajouter les ressources informatiques de votre organisation</p>
      <button class="btn btn-primary" @click="showModal = true">Ajouter un actif</button>
    </div>

    <transition name="fade">
      <div v-if="showModal || editingAsset" class="modal-overlay" @click.self="closeModal">
        <transition name="slide-up">
          <div class="modal card">
            <div class="modal-header">
              <h3>{{ editingAsset ? 'Modifier l\'actif' : 'Nouvel actif' }}</h3>
              <button class="btn btn-ghost btn-icon" @click="closeModal">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Nom de l'actif *</label>
                  <input v-model="form.name" class="input-field" placeholder="Serveur Web Principal" />
                </div>
                <div class="form-group">
                  <label class="label">Type *</label>
                  <select v-model="form.type" class="input-field">
                    <option v-for="t in assetTypes" :key="t.value" :value="t.value">{{ t.label }}</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Adresse IP</label>
                  <input v-model="form.ip" class="input-field" placeholder="10.0.1.10" />
                </div>
                <div class="form-group">
                  <label class="label">Système d'exploitation</label>
                  <input v-model="form.os" class="input-field" placeholder="Ubuntu 22.04" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Criticité</label>
                  <select v-model="form.criticality" class="input-field">
                    <option value="critical">Critique</option>
                    <option value="high">Élevé</option>
                    <option value="medium">Modéré</option>
                    <option value="low">Faible</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="label">Dernier patch</label>
                  <input v-model="form.lastPatch" type="date" class="input-field" />
                </div>
              </div>
              <div class="form-group">
                <label class="label">Notes</label>
                <textarea v-model="form.notes" class="input-field" rows="2" placeholder="Description ou contexte…"></textarea>
              </div>
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="form.internetFacing" class="checkbox" />
                  <span>Exposé sur Internet</span>
                </label>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-primary" @click="submitForm" :disabled="submitting">
                {{ submitting ? 'Enregistrement…' : (editingAsset ? 'Mettre à jour' : 'Créer l\'actif') }}
              </button>
            </div>
          </div>
        </transition>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
        <div class="modal modal-sm card">
          <div class="modal-header">
            <h3>Supprimer l'actif</h3>
          </div>
          <div class="modal-body">
            <p style="color: var(--text-secondary); font-size:13px">Voulez-vous vraiment supprimer <strong>{{ deleteTarget.name }}</strong> ? Cette action supprimera également les liaisons aux vulnérabilités associées.</p>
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
import { ref, onMounted, inject, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAssetsStore } from '@/stores'

const store = useAssetsStore()
const router = useRouter()
const showToast = inject('showToast')
const activeCompany = inject('activeCompany')

const showModal = ref(false)
const editingAsset = ref(null)
const deleteTarget = ref(null)
const submitting = ref(false)
const search = ref('')
const filterType = ref('')
const filterCriticality = ref('')
const viewMode = ref('grid')

const assetTypes = [
  { value: 'web_server', label: 'Serveur Web' },
  { value: 'database', label: 'Base de données' },
  { value: 'workstation', label: 'Poste utilisateur' },
  { value: 'router', label: 'Routeur' },
  { value: 'firewall', label: 'Pare-feu' },
  { value: 'business_app', label: 'Application métier' }
]

const defaultForm = () => ({ name: '', type: 'web_server', ip: '', os: '', criticality: 'medium', internetFacing: false, lastPatch: '', notes: '' })
const form = ref(defaultForm())

let debounceTimer = null
function debouncedFetch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(fetchAssets, 300)
}

async function fetchAssets() {
  const params = {}
  if (activeCompany?.value?.id) params.companyId = activeCompany.value.id
  if (search.value) params.search = search.value
  if (filterType.value) params.type = filterType.value
  if (filterCriticality.value) params.criticality = filterCriticality.value
  await store.fetchAll(params)
}

function goToDetail(id) { router.push(`/assets/${id}`) }

function editAsset(asset) {
  editingAsset.value = asset
  form.value = { ...asset, lastPatch: asset.lastPatch || '' }
}

function closeModal() {
  showModal.value = false
  editingAsset.value = null
  form.value = defaultForm()
}

async function submitForm() {
  if (!form.value.name?.trim()) return showToast('Le nom est obligatoire', 'error')
  if (!form.value.type) return showToast('Le type est obligatoire', 'error')
  submitting.value = true
  try {
    if (editingAsset.value) {
      await store.update(editingAsset.value.id, form.value)
      showToast('Actif mis à jour', 'success')
    } else {
      await store.create({ ...form.value, companyId: activeCompany?.value?.id })
      showToast('Actif créé', 'success')
    }
    closeModal()
  } catch (e) {
    showToast(e.message, 'error')
  } finally {
    submitting.value = false
  }
}

function confirmDelete(asset) { deleteTarget.value = asset }

async function doDelete() {
  submitting.value = true
  try {
    await store.remove(deleteTarget.value.id)
    showToast('Actif supprimé', 'success')
    deleteTarget.value = null
  } catch (e) {
    showToast(e.message, 'error')
  } finally {
    submitting.value = false
  }
}

function typeLabel(t) {
  return { web_server: 'Serveur Web', database: 'Base de données', workstation: 'Poste', router: 'Routeur', firewall: 'Pare-feu', business_app: 'App métier' }[t] || t
}
function critLabel(c) { return { critical: 'Critique', high: 'Élevé', medium: 'Modéré', low: 'Faible' }[c] || c }
function formatDate(d) { return new Date(d).toLocaleDateString('fr-FR') }

function typeIcon(type) {
  const m = {
    web_server: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>`,
    database: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
    workstation: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    router: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="9" width="20" height="10" rx="2"/><circle cx="6" cy="14" r="1" fill="currentColor"/><circle cx="10" cy="14" r="1" fill="currentColor"/><path d="M12 3v6M8 5l4-2 4 2"/></svg>`,
    firewall: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/></svg>`,
    business_app: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`
  }
  return m[type] || ''
}

watch(() => activeCompany?.value?.id, fetchAssets)
onMounted(fetchAssets)
</script>

<style scoped>
.filters-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-wrap { position: relative; flex: 1; min-width: 200px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
.search-input { padding-left: 32px; }

.filter-select { width: 170px; flex-shrink: 0; }

.view-toggle {
  display: flex;
  background: var(--bg-elevated);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius);
  overflow: hidden;
  flex-shrink: 0;
}
.toggle-btn {
  padding: 7px 10px;
  background: none;
  border: none;
  color: var(--text-muted);
  transition: all var(--transition);
  display: flex;
  align-items: center;
}
.toggle-btn.active { background: var(--bg-active); color: var(--text-primary); }

.assets-grid { margin-bottom: 20px; }

.asset-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition);
}
.asset-card:hover { border-color: var(--accent); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(124,92,191,0.1); }

.asset-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 0;
}

.asset-type-badge {
  width: 36px;
  height: 36px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
}
.type-web_server { background: var(--cyan-dim); color: var(--cyan); border: 1px solid var(--cyan-border); }
.type-database { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
.type-workstation { background: var(--green-dim); color: var(--green); border: 1px solid rgba(35,209,139,0.25); }
.type-router { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(229,192,123,0.25); }
.type-firewall { background: var(--orange-dim); color: var(--orange); border: 1px solid rgba(232,130,58,0.25); }
.type-business_app { background: var(--red-dim); color: var(--red); border: 1px solid rgba(244,125,125,0.25); }

.asset-card-actions { display: flex; gap: 4px; opacity: 0; transition: opacity var(--transition); }
.asset-card:hover .asset-card-actions { opacity: 1; }

.asset-card-body { padding: 12px 16px; flex: 1; }
.asset-name { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px; }
.asset-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.asset-notes { font-size: 11px; color: var(--text-muted); line-height: 1.4; }

.asset-card-footer {
  padding: 10px 16px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  border-top: 1px solid var(--border);
  margin-top: auto;
}

.internet-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 600;
  color: var(--cyan);
  background: var(--cyan-dim);
  border: 1px solid var(--cyan-border);
  padding: 2px 7px;
  border-radius: 100px;
}

.internet-badge-small {
  font-size: 11px;
  color: var(--cyan);
  font-weight: 500;
}

.patch-info { font-size: 11px; color: var(--text-muted); margin-left: auto; }

.asset-table { overflow: hidden; }
.table { width: 100%; border-collapse: collapse; }
.table th {
  padding: 10px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}
.table td { padding: 10px 16px; border-bottom: 1px solid var(--border); vertical-align: middle; }
.table-row { cursor: pointer; transition: background var(--transition); }
.table-row:hover td { background: var(--bg-elevated); }
.table-row:last-child td { border-bottom: none; }
.table-name { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.type-label { font-size: 12px; color: var(--text-secondary); }
.table-actions { display: flex; gap: 4px; opacity: 0; transition: opacity var(--transition); }
.table-row:hover .table-actions { opacity: 1; }

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
}
.modal-sm { max-width: 400px; }

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border);
}
.modal-header h3 { font-size: 15px; font-weight: 600; }

.modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 24px 20px;
  border-top: 1px solid var(--border);
}

.checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 13px; color: var(--text-primary); }
.checkbox { width: 16px; height: 16px; accent-color: var(--accent); }
</style>
