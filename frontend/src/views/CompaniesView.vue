<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Gestion multi-entreprises</h1>
        <p class="page-subtitle">Administration de toutes les organisations analysées</p>
      </div>
      <button class="btn btn-primary" @click="openModal(null)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Nouvelle entreprise
      </button>
    </div>

    <div class="companies-grid">
      <div v-for="c in store.companies" :key="c.id" class="company-card card" :class="{ active: c.id === store.active?.id }">
        <div class="cc-header">
          <div class="cc-avatar">{{ avatarChar(c.name) }}</div>
          <div class="cc-info">
            <h3 class="cc-name">{{ c.name }}</h3>
            <div class="cc-sector-badge">
              <span class="badge badge-accent">{{ c.sector }}</span>
              <span class="tag">{{ c.location }}</span>
            </div>
          </div>
          <div class="cc-active-dot" v-if="c.id === store.active?.id" title="Entreprise active">
            <div class="active-pulse"></div>
          </div>
        </div>

        <p class="cc-desc">{{ c.description || 'Aucune description' }}</p>

        <div class="cc-stats">
          <div class="cc-stat">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            {{ c.employees }} employés
          </div>
          <div class="cc-stat">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>
            {{ c.servers }} serveurs
          </div>
          <div class="cc-stat">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10z"/></svg>
            {{ c.exposedServices?.length }} services Internet
          </div>
        </div>

        <div class="cc-services">
          <span v-for="s in (c.exposedServices || []).slice(0, 4)" :key="s" class="svc-tag">{{ s }}</span>
          <span v-if="(c.exposedServices || []).length > 4" class="svc-more">+{{ c.exposedServices.length - 4 }}</span>
        </div>

        <div class="cc-footer">
          <button class="btn btn-secondary btn-sm" @click="setActive(c)" :class="{ active: c.id === store.active?.id }">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            {{ c.id === store.active?.id ? 'Entreprise active' : 'Sélectionner' }}
          </button>
          <div class="cc-actions">
            <button class="btn btn-ghost btn-icon btn-sm" @click="openModal(c)" title="Modifier">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn btn-danger btn-icon btn-sm" @click="deleteTarget = c" title="Supprimer" :disabled="store.companies.length <= 1">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <transition name="slide-up">
          <div class="modal card">
            <div class="modal-header">
              <h3>{{ editing ? 'Modifier l\'entreprise' : 'Nouvelle entreprise' }}</h3>
              <button class="btn btn-ghost btn-icon" @click="closeModal">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Nom *</label>
                  <input v-model="form.name" class="input-field" placeholder="NovaTech Solutions" />
                </div>
                <div class="form-group">
                  <label class="label">Secteur</label>
                  <select v-model="form.sector" class="input-field">
                    <option v-for="s in sectors" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Localisation</label>
                  <input v-model="form.location" class="input-field" placeholder="Paris, France" />
                </div>
                <div class="form-group">
                  <label class="label">Employés</label>
                  <input v-model.number="form.employees" type="number" min="0" class="input-field" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="label">Serveurs</label>
                  <input v-model.number="form.servers" type="number" min="0" class="input-field" />
                </div>
                <div class="form-group">
                  <label class="label">Postes clients</label>
                  <input v-model.number="form.workstations" type="number" min="0" class="input-field" />
                </div>
              </div>
              <div class="form-group">
                <label class="label">Description</label>
                <textarea v-model="form.description" class="input-field" rows="2" placeholder="Description de l'activité…"></textarea>
              </div>
              <div class="form-group">
                <label class="label">Services exposés</label>
                <div class="services-selected">
                  <div v-for="s in form.exposedServices" :key="s" class="svc-chip">
                    {{ s }}<button @click="rmSvc(s)" class="chip-rm">×</button>
                  </div>
                </div>
                <div class="svc-add-row">
                  <input v-model="newSvc" class="input-field" placeholder="HTTPS, SSH, VPN…" @keyup.enter="addSvc" style="flex:1" />
                  <button class="btn btn-secondary" @click="addSvc">+</button>
                </div>
                <div class="common-svcs">
                  <button v-for="s in commonSvcs.filter(x => !form.exposedServices.includes(x))" :key="s" class="btn btn-ghost btn-sm" @click="form.exposedServices.push(s)">+ {{ s }}</button>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-primary" @click="submit" :disabled="submitting">
                {{ submitting ? 'Enregistrement…' : (editing ? 'Mettre à jour' : 'Créer') }}
              </button>
            </div>
          </div>
        </transition>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
        <div class="modal modal-sm card">
          <div class="modal-header"><h3>Supprimer l'entreprise</h3></div>
          <div class="modal-body">
            <p style="color:var(--text-secondary);font-size:13px">Voulez-vous supprimer <strong>{{ deleteTarget.name }}</strong> ? Tous les actifs et vulnérabilités associés seront également supprimés.</p>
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
import { ref, inject, onMounted } from 'vue'
import { useCompaniesStore, useStatsStore } from '@/stores'
import { stripEmoji } from '@/utils/stripEmoji'

function avatarChar(name) { const s = stripEmoji(name || ''); return s ? s[0] : '?' }

const store = useCompaniesStore()
const statsStore = useStatsStore()
const showToast = inject('showToast')

const showModal = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const submitting = ref(false)
const newSvc = ref('')

const sectors = ['Fintech', 'Santé', 'Commerce', 'Industrie', 'Services', 'Éducation', 'Transport', 'Énergie', 'Défense', 'Médias', 'Immobilier', 'Autre']
const commonSvcs = ['HTTPS', 'HTTP', 'SSH', 'FTP', 'SFTP', 'VPN', 'Email SMTP', 'DNS', 'RDP', 'API REST', 'WebSocket']

const defaultForm = () => ({ name: '', sector: 'Fintech', location: '', employees: 0, servers: 0, workstations: 0, exposedServices: [], description: '' })
const form = ref(defaultForm())

function openModal(c) {
  editing.value = c
  form.value = c ? { ...c, exposedServices: [...(c.exposedServices || [])] } : defaultForm()
  showModal.value = true
}
function closeModal() { showModal.value = false; editing.value = null; form.value = defaultForm() }

function addSvc() { const s = newSvc.value.trim(); if (s && !form.value.exposedServices.includes(s)) { form.value.exposedServices.push(s) } newSvc.value = '' }
function rmSvc(s) { form.value.exposedServices = form.value.exposedServices.filter(x => x !== s) }

async function setActive(c) {
  store.setActive(c.id)
  await statsStore.fetch(c.id)
  showToast(`${c.name} sélectionnée`, 'success')
}

async function submit() {
  if (!form.value.name?.trim()) return showToast('Nom obligatoire', 'error')
  submitting.value = true
  try {
    if (editing.value) { await store.update(editing.value.id, form.value); showToast('Entreprise mise à jour', 'success') }
    else { await store.create(form.value); showToast('Entreprise créée', 'success') }
    closeModal()
  } catch (e) { showToast(e.message, 'error') }
  finally { submitting.value = false }
}

async function doDelete() {
  submitting.value = true
  try {
    await store.remove(deleteTarget.value.id)
    showToast('Entreprise supprimée', 'success')
    deleteTarget.value = null
  } catch (e) { showToast(e.message, 'error') }
  finally { submitting.value = false }
}

onMounted(() => store.fetchAll())
</script>

<style scoped>
.companies-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }

.company-card { padding: 20px; display: flex; flex-direction: column; gap: 14px; transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition); }
.company-card:hover { transform: translateY(-2px); box-shadow: var(--shadow); border-color: var(--border-bright); }
.company-card.active { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent-glow), var(--shadow); }

.cc-header { display: flex; align-items: flex-start; gap: 12px; }
.cc-avatar { width: 44px; height: 44px; background: var(--accent); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; color: #fff; flex-shrink: 0; }
.cc-info { flex: 1; min-width: 0; }
.cc-name { font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cc-sector-badge { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.cc-active-dot { flex-shrink: 0; }
.active-pulse { width: 10px; height: 10px; background: var(--green); border-radius: 50%; animation: pulse-glow 2s infinite; box-shadow: 0 0 6px var(--green); }

.cc-desc { font-size: 12px; color: var(--text-secondary); line-height: 1.5; flex: 1; }

.cc-stats { display: flex; gap: 14px; flex-wrap: wrap; }
.cc-stat { display: flex; align-items: center; gap: 5px; font-size: 11px; color: var(--text-secondary); }

.cc-services { display: flex; gap: 5px; flex-wrap: wrap; }
.svc-tag { padding: 2px 7px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: var(--radius-sm); font-size: 10px; font-family: var(--font-mono); color: var(--cyan); }
.svc-more { padding: 2px 7px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: var(--radius-sm); font-size: 10px; color: var(--text-muted); }

.cc-footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border); padding-top: 12px; }
.cc-actions { display: flex; gap: 4px; }
.btn.active { background: var(--accent-dim); color: var(--accent-bright); border-color: rgba(124,92,191,0.3); }

.services-selected { display: flex; flex-wrap: wrap; gap: 6px; min-height: 30px; margin-bottom: 8px; }
.svc-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; background: var(--accent-dim); border: 1px solid rgba(124,92,191,0.3); border-radius: 100px; font-size: 11px; color: var(--accent-bright); }
.chip-rm { background: none; border: none; color: var(--text-muted); font-size: 14px; line-height: 1; padding: 0; cursor: pointer; }
.chip-rm:hover { color: var(--red); }
.svc-add-row { display: flex; gap: 8px; margin-bottom: 8px; }
.common-svcs { display: flex; flex-wrap: wrap; gap: 4px; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal { width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; }
.modal-sm { max-width: 400px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid var(--border); }
.modal-header h3 { font-size: 15px; font-weight: 600; }
.modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 24px 20px; border-top: 1px solid var(--border); }
</style>
