<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Plan de remédiation</h1>
        <p class="page-subtitle">Suivi des actions de sécurité par statut</p>
      </div>
      <button class="btn btn-primary" @click="openModal(null)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Nouvelle action
      </button>
    </div>

    <div class="kanban-board">
      <div v-for="col in columns" :key="col.key" class="kanban-col"
        @dragover.prevent="dragOver($event, col.key)"
        @drop="drop($event, col.key)"
        :class="{ 'drag-over': dragOverCol === col.key }">
        <div class="col-header">
          <div class="col-title-wrap">
            <div class="col-dot" :style="{ background: col.color }"></div>
            <h3 class="col-title">{{ col.label }}</h3>
          </div>
          <span class="col-count">{{ cardsByCol(col.key).length }}</span>
        </div>

        <div class="col-cards">
          <div v-for="card in cardsByCol(col.key)" :key="card.id" class="kanban-card card"
            :class="`priority-${card.priority}`"
            draggable="true"
            @dragstart="dragStart($event, card)"
            @dragend="dragEnd">
            <div class="card-priority-dot" :class="`dot-${card.priority}`"></div>
            <div class="card-content">
              <div class="card-title">{{ card.title }}</div>
              <p v-if="card.description" class="card-desc">{{ card.description }}</p>
              <div class="card-footer">
                <span class="badge" :class="priorityBadgeClass(card.priority)">{{ priorityLabel(card.priority) }}</span>
                <div class="card-actions">
                  <button class="card-btn" @click="openModal(card)" title="Modifier">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="card-btn card-btn-del" @click="remove(card.id)" title="Supprimer">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="add-card-btn" @click="openModal(null, col.key)">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Ajouter
          </div>
        </div>
      </div>
    </div>

    <transition name="fade">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal card">
          <div class="modal-header">
            <h3>{{ editing ? 'Modifier l\'action' : 'Nouvelle action' }}</h3>
            <button class="btn btn-ghost btn-icon" @click="closeModal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group"><label class="label">Titre *</label><input v-model="form.title" class="input-field" placeholder="Ex: Mettre à jour le firmware du routeur" /></div>
            <div class="form-group"><label class="label">Description</label><textarea v-model="form.description" class="input-field" rows="2" placeholder="Détails de l'action…"></textarea></div>
            <div class="form-row">
              <div class="form-group">
                <label class="label">Priorité</label>
                <select v-model="form.priority" class="input-field">
                  <option value="critical">Critique</option>
                  <option value="high">Élevée</option>
                  <option value="medium">Modérée</option>
                  <option value="low">Faible</option>
                </select>
              </div>
              <div class="form-group">
                <label class="label">Statut</label>
                <select v-model="form.status" class="input-field">
                  <option v-for="c in columns" :key="c.key" :value="c.key">{{ c.label }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" @click="closeModal">Annuler</button>
            <button class="btn btn-primary" @click="submit" :disabled="submitting">{{ submitting ? 'Enregistrement…' : (editing ? 'Mettre à jour' : 'Créer') }}</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, inject, watch, onMounted } from 'vue'
import { api } from '@/composables/useApi'

const activeCompany = inject('activeCompany')
const showToast = inject('showToast')

const cards = ref([])
const showModal = ref(false)
const editing = ref(null)
const submitting = ref(false)
const dragCard = ref(null)
const dragOverCol = ref(null)
const form = ref({ title: '', description: '', priority: 'high', status: 'todo' })

const columns = [
  { key: 'todo', label: 'À faire', color: '#8b8fa8' },
  { key: 'in_progress', label: 'En cours', color: '#e5c07b' },
  { key: 'done', label: 'Terminé', color: '#23d18b' }
]

const cardsByCol = (col) => cards.value.filter(c => c.status === col)
function priorityLabel(p) { return { critical: 'Critique', high: 'Élevée', medium: 'Modérée', low: 'Faible' }[p] || p }
function priorityBadgeClass(p) { return `badge-${p}` }

function openModal(card, defaultStatus = 'todo') {
  editing.value = card
  form.value = card ? { ...card } : { title: '', description: '', priority: 'high', status: defaultStatus }
  showModal.value = true
}
function closeModal() { showModal.value = false; editing.value = null }

async function submit() {
  if (!form.value.title?.trim()) return showToast('Titre obligatoire', 'error')
  submitting.value = true
  try {
    const cid = activeCompany?.value?.id
    if (editing.value) {
      const updated = await api.remediations.update(editing.value.id, form.value)
      const idx = cards.value.findIndex(c => c.id === editing.value.id)
      if (idx !== -1) cards.value[idx] = updated
      showToast('Action mise à jour', 'success')
    } else {
      const created = await api.remediations.create({ ...form.value, companyId: cid })
      cards.value.unshift(created)
      showToast('Action créée', 'success')
    }
    closeModal()
  } catch (e) { showToast(e.message, 'error') }
  finally { submitting.value = false }
}

async function remove(id) {
  await api.remediations.delete(id)
  cards.value = cards.value.filter(c => c.id !== id)
  showToast('Action supprimée', 'success')
}

function dragStart(e, card) { dragCard.value = card; e.dataTransfer.effectAllowed = 'move' }
function dragEnd() { dragOverCol.value = null }
function dragOver(e, col) { dragOverCol.value = col }
async function drop(e, col) {
  if (!dragCard.value || dragCard.value.status === col) { dragOverCol.value = null; return }
  const card = dragCard.value
  const idx = cards.value.findIndex(c => c.id === card.id)
  if (idx !== -1) cards.value[idx].status = col
  dragOverCol.value = null; dragCard.value = null
    try {
      await api.remediations.update(card.id, { status: col })
      if (col === 'done') showToast('Action terminée !', 'success')
    } catch {}
}

async function load() {
  const cid = activeCompany?.value?.id
  if (!cid) return
  cards.value = await api.remediations.list(cid)
}

watch(() => activeCompany?.value?.id, load)
onMounted(load)
</script>

<style scoped>
.kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; align-items: start; }

.kanban-col { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 14px; min-height: 300px; transition: background var(--transition); }
.kanban-col.drag-over { background: var(--bg-hover); border-color: var(--accent); }

.col-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.col-title-wrap { display: flex; align-items: center; gap: 8px; }
.col-dot { width: 8px; height: 8px; border-radius: 50%; }
.col-title { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.col-count { font-size: 11px; font-weight: 700; font-family: var(--font-mono); background: var(--bg-active); color: var(--text-secondary); padding: 1px 7px; border-radius: 100px; }

.col-cards { display: flex; flex-direction: column; gap: 8px; }

.kanban-card { padding: 12px 14px; cursor: grab; position: relative; display: flex; gap: 10px; transition: all var(--transition); }
.kanban-card:active { cursor: grabbing; opacity: 0.8; transform: scale(0.98); }
.kanban-card:hover { border-color: var(--border-bright); transform: translateY(-1px); box-shadow: var(--shadow); }
.card-priority-dot { width: 3px; border-radius: 2px; flex-shrink: 0; align-self: stretch; }
.dot-critical { background: var(--red); }
.dot-high { background: var(--orange); }
.dot-medium { background: var(--yellow); }
.dot-low { background: var(--green); }
.card-content { flex: 1; min-width: 0; }
.card-title { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px; line-height: 1.4; }
.card-desc { font-size: 11px; color: var(--text-secondary); line-height: 1.4; margin-bottom: 8px; }
.card-footer { display: flex; align-items: center; justify-content: space-between; }
.card-actions { display: flex; gap: 4px; opacity: 0; transition: opacity var(--transition); }
.kanban-card:hover .card-actions { opacity: 1; }
.card-btn { background: none; border: none; color: var(--text-muted); padding: 3px; border-radius: 4px; cursor: pointer; display: flex; align-items: center; transition: all var(--transition); }
.card-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
.card-btn-del:hover { color: var(--red); background: var(--red-dim); }

.add-card-btn { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-radius: var(--radius); font-size: 12px; color: var(--text-muted); cursor: pointer; transition: all var(--transition); border: 1px dashed transparent; }
.add-card-btn:hover { color: var(--text-primary); background: var(--bg-hover); border-color: var(--border-bright); }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal { width: 100%; max-width: 480px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 16px; border-bottom: 1px solid var(--border); }
.modal-header h3 { font-size: 15px; font-weight: 600; }
.modal-body { padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 24px 20px; border-top: 1px solid var(--border); }

@media (max-width: 900px) { .kanban-board { grid-template-columns: 1fr; } }
</style>