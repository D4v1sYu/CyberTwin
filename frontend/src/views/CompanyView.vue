<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Entreprise</h1>
        <p class="page-subtitle">Informations sur l'organisation analysée</p>
      </div>
      <div class="header-actions">
        <button v-if="!editing" class="btn btn-secondary" @click="startEdit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          Modifier
        </button>
        <template v-else>
          <button class="btn btn-ghost" @click="cancelEdit">Annuler</button>
          <button class="btn btn-primary" @click="saveEdit" :disabled="saving">{{ saving ? 'Enregistrement…' : 'Enregistrer' }}</button>
        </template>
      </div>
    </div>

    <div v-if="!editing" class="company-view">
      <div class="company-hero card">
        <div class="hero-bg"></div>
        <div class="hero-content">
          <div class="company-avatar">{{ avatarChar(company?.name) }}</div>
          <div class="company-main">
            <h2 class="company-name">{{ company?.name }}</h2>
            <div class="company-tags">
              <span class="badge badge-accent">{{ company?.sector }}</span>
              <span class="tag"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>{{ company?.location }}</span>
            </div>
            <p class="company-desc">{{ company?.description }}</p>
          </div>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:16px">
        <div class="stat-card card card-p" v-for="s in companyStats" :key="s.label">
          <div class="sc-icon" v-html="s.icon"></div>
          <div class="sc-val">{{ s.value }}</div>
          <div class="sc-lbl">{{ s.label }}</div>
        </div>
      </div>

      <div class="card card-p">
        <div class="services-header">
          <h3 class="sec-title">Services exposés sur Internet</h3>
          <span class="badge badge-high">{{ company?.exposedServices?.length }} exposés</span>
        </div>
        <div class="services-grid">
          <div v-for="s in company?.exposedServices" :key="s" class="svc-pill">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10z"/></svg>
            {{ s }}
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card card-p">
      <h3 class="sec-title" style="margin-bottom:16px">Informations générales</h3>
      <div class="form-row">
        <div class="form-group"><label class="label">Nom *</label><input v-model="form.name" class="input-field" /></div>
        <div class="form-group"><label class="label">Secteur</label><select v-model="form.sector" class="input-field"><option v-for="s in sectors" :key="s" :value="s">{{ s }}</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="label">Localisation</label><input v-model="form.location" class="input-field" /></div>
        <div class="form-group"><label class="label">Description</label><input v-model="form.description" class="input-field" /></div>
      </div>
      <div class="divider"></div>
      <h3 class="sec-title" style="margin-bottom:16px">Infrastructure</h3>
      <div class="form-row" style="grid-template-columns:repeat(3,1fr)">
        <div class="form-group"><label class="label">Employés</label><input v-model.number="form.employees" type="number" class="input-field" /></div>
        <div class="form-group"><label class="label">Serveurs</label><input v-model.number="form.servers" type="number" class="input-field" /></div>
        <div class="form-group"><label class="label">Postes clients</label><input v-model.number="form.workstations" type="number" class="input-field" /></div>
      </div>
      <div class="divider"></div>
      <h3 class="sec-title" style="margin-bottom:12px">Services exposés</h3>
      <div class="services-edit">
        <div class="svc-selected">
          <div v-for="s in form.exposedServices" :key="s" class="svc-chip">{{ s }}<button @click="rmSvc(s)" class="chip-rm">×</button></div>
        </div>
        <div class="svc-add-row">
          <input v-model="newSvc" class="input-field" placeholder="Ajouter un service…" @keyup.enter="addSvc" style="flex:1" />
          <button class="btn btn-secondary" @click="addSvc">Ajouter</button>
        </div>
        <div class="common-svcs">
          <button v-for="s in commonSvcs.filter(x => !form.exposedServices.includes(x))" :key="s" class="btn btn-ghost btn-sm" @click="form.exposedServices.push(s)">+ {{ s }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch } from 'vue'
import { useCompaniesStore } from '@/stores'
import { api } from '@/composables/useApi'
import { stripEmoji } from '@/utils/stripEmoji'

function avatarChar(name) { const s = stripEmoji(name || ''); return s ? s[0] : '?' }

const activeCompany = inject('activeCompany')
const store = useCompaniesStore()
const showToast = inject('showToast')

const editing = ref(false)
const saving = ref(false)
const newSvc = ref('')
const form = ref({})
const company = ref(null)

const sectors = ['Fintech', 'Santé', 'Commerce', 'Industrie', 'Services', 'Éducation', 'Transport', 'Énergie', 'Défense', 'Médias', 'Autre']
const commonSvcs = ['HTTPS', 'HTTP', 'SSH', 'FTP', 'VPN', 'Email SMTP', 'DNS', 'RDP', 'API REST', 'WebSocket', 'SFTP']

const companyStats = computed(() => [
  { label: 'Employés', value: company.value?.employees?.toLocaleString('fr-FR') || '—', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>` },
  { label: 'Serveurs', value: company.value?.servers || '—', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/></svg>` },
  { label: 'Postes clients', value: company.value?.workstations || '—', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>` },
  { label: 'Services Internet', value: company.value?.exposedServices?.length || '—', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10z"/></svg>` }
])

function startEdit() {
  form.value = { ...company.value, exposedServices: [...(company.value?.exposedServices || [])] }
  editing.value = true
}
function cancelEdit() { editing.value = false }
function addSvc() { const s = newSvc.value.trim(); if (s && !form.value.exposedServices.includes(s)) form.value.exposedServices.push(s); newSvc.value = '' }
function rmSvc(s) { form.value.exposedServices = form.value.exposedServices.filter(x => x !== s) }

async function saveEdit() {
  if (!form.value.name?.trim()) return showToast('Le nom est obligatoire', 'error')
  saving.value = true
  try {
    const updated = await store.update(company.value.id, form.value)
    company.value = updated
    editing.value = false
    showToast('Entreprise mise à jour', 'success')
  } catch (e) { showToast(e.message, 'error') }
  finally { saving.value = false }
}

async function load() {
  if (!activeCompany?.value?.id) return
  company.value = await api.company.get(activeCompany.value.id)
}

watch(() => activeCompany?.value?.id, load)
onMounted(load)
</script>

<style scoped>
.header-actions { display: flex; gap: 8px; }
.company-hero { position: relative; overflow: hidden; margin-bottom: 16px; }
.hero-bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 80% 50%, rgba(124,92,191,0.12) 0%, transparent 60%); pointer-events: none; }
.hero-content { display: flex; align-items: center; gap: 24px; padding: 28px; }
.company-avatar { width: 72px; height: 72px; background: var(--accent); border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 800; color: #fff; flex-shrink: 0; box-shadow: 0 8px 24px rgba(124,92,191,0.35); }
.company-name { font-size: 24px; font-weight: 700; margin-bottom: 10px; }
.company-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.company-desc { font-size: 13px; color: var(--text-secondary); }
.stat-card { text-align: center; }
.sc-icon { display: flex; justify-content: center; margin-bottom: 10px; color: var(--accent-bright); opacity: 0.8; }
.sc-val { font-size: 26px; font-weight: 700; font-family: var(--font-mono); }
.sc-lbl { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
.services-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.sec-title { font-size: 14px; font-weight: 600; }
.services-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.svc-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: 100px; font-size: 12px; font-weight: 500; color: var(--cyan); font-family: var(--font-mono); }
.svc-selected { display: flex; flex-wrap: wrap; gap: 6px; min-height: 30px; margin-bottom: 10px; }
.svc-chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; background: var(--accent-dim); border: 1px solid rgba(124,92,191,0.3); border-radius: 100px; font-size: 12px; color: var(--accent-bright); }
.chip-rm { background: none; border: none; color: var(--text-muted); font-size: 15px; line-height: 1; padding: 0; cursor: pointer; }
.chip-rm:hover { color: var(--red); }
.svc-add-row { display: flex; gap: 8px; margin-bottom: 10px; }
.common-svcs { display: flex; flex-wrap: wrap; gap: 4px; }
.services-edit { display: flex; flex-direction: column; gap: 0; }
.badge-accent { background: var(--accent-dim); color: var(--accent-bright); border: 1px solid rgba(124,92,191,0.3); }
</style>
