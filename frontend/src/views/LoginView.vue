<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-orb bg-orb-1"></div>
      <div class="bg-orb bg-orb-2"></div>
      <div class="bg-grid"></div>
    </div>

    <div class="login-card">
      <div class="login-logo">
        <div class="logo-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z" fill="var(--accent)"/>
            <path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div>
          <div class="logo-name">CyberTwin</div>
          <div class="logo-tagline">Simulateur de Risque Cyber</div>
        </div>
      </div>

      <h1 class="login-title">Connexion</h1>
      <p class="login-subtitle">Accédez à votre espace d'analyse de sécurité</p>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="label">Identifiant</label>
          <div class="input-wrap">
            <svg class="input-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input v-model="form.username" class="input-field input-with-icon" placeholder="admin" autocomplete="username" required />
          </div>
        </div>
        <div class="form-group">
          <label class="label">Mot de passe</label>
          <div class="input-wrap">
            <svg class="input-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            <input v-model="form.password" :type="showPwd ? 'text' : 'password'" class="input-field input-with-icon input-with-icon-right" placeholder="••••••••" autocomplete="current-password" required />
            <button type="button" class="pwd-toggle" @click="showPwd = !showPwd">
              <svg v-if="!showPwd" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22"/></svg>
            </button>
          </div>
        </div>

        <transition name="fade">
          <div v-if="error" class="login-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {{ error }}
          </div>
        </transition>

        <button type="submit" class="btn btn-primary btn-login" :disabled="loading">
          <svg v-if="loading" class="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
          {{ loading ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>

      <div class="demo-accounts">
        <div class="demo-label">Comptes de démonstration</div>
        <div class="demo-grid">
          <button class="demo-btn" @click="fillDemo('admin', 'admin123')">
            <div class="demo-role">Admin</div>
            <div class="demo-creds">admin / admin123</div>
          </button>
          <button class="demo-btn" @click="fillDemo('bob', 'bob123')">
            <div class="demo-role">Analyst</div>
            <div class="demo-creds">bob / bob123</div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, useThemeStore, useCompaniesStore } from '@/stores'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const companiesStore = useCompaniesStore()

themeStore.init()

const form = ref({ username: '', password: '' })
const showPwd = ref(false)
const error = ref('')
const loading = ref(false)

function fillDemo(u, p) { form.value.username = u; form.value.password = p }

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await authStore.login(form.value.username, form.value.password)
    await companiesStore.fetchAll()
    
    const user = authStore.user
    const c = companiesStore.companies.find(x => x.id === user?.companyId) || companiesStore.companies[0]
    if (c) {
      companiesStore.setActive(c.id)
    }

    router.push('/dashboard')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.login-bg { position: fixed; inset: 0; z-index: 0; }
.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}
.bg-orb-1 { width: 500px; height: 500px; background: radial-gradient(circle, rgba(124,92,191,0.18) 0%, transparent 70%); top: -100px; right: -100px; }
.bg-orb-2 { width: 400px; height: 400px; background: radial-gradient(circle, rgba(33,212,253,0.08) 0%, transparent 70%); bottom: -80px; left: -80px; }
.bg-grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.3;
  mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  background: var(--bg-surface);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-xl);
  padding: 36px;
  box-shadow: var(--shadow-lg);
}

.login-logo { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; }
.logo-icon { width: 48px; height: 48px; background: var(--accent-dim); border: 1px solid rgba(124,92,191,0.3); border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; }
.logo-name { font-size: 18px; font-weight: 800; color: var(--text-primary); }
.logo-tagline { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

.login-title { font-size: 22px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.login-subtitle { font-size: 13px; color: var(--text-secondary); margin-bottom: 28px; }

.login-form { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }

.input-wrap { position: relative; }
.input-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
.input-with-icon { padding-left: 34px; }
.input-with-icon-right { padding-right: 36px; }
.pwd-toggle { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-muted); padding: 4px; display: flex; align-items: center; transition: color var(--transition); }
.pwd-toggle:hover { color: var(--text-primary); }

.login-error { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: rgba(244,125,125,0.1); border: 1px solid rgba(244,125,125,0.3); border-radius: var(--radius); font-size: 13px; color: var(--red); }

.btn-login { width: 100%; justify-content: center; padding: 11px; font-size: 14px; font-weight: 600; }

.demo-accounts {}
.demo-label { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; text-align: center; }
.demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.demo-btn { padding: 10px 12px; background: var(--bg-elevated); border: 1px solid var(--border-bright); border-radius: var(--radius); cursor: pointer; transition: all var(--transition); text-align: left; }
.demo-btn:hover { border-color: var(--accent); background: var(--accent-dim); }
.demo-role { font-size: 12px; font-weight: 600; color: var(--text-primary); margin-bottom: 3px; }
.demo-creds { font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); }
</style>