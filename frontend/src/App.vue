<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import DashboardView from './views/DashboardView.vue'

const { locale, t } = useI18n()

const API_BASE = (import.meta.env.VITE_API_BASE_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '')).replace(/\/+$/, '')
const AUTH_KEY = 'aquaphase-token'
const isLoggedIn = ref(false)

type AuthTab = 'login' | 'register' | 'reset'

const activeTab = ref<AuthTab>('login')
const form = ref({
  name: '',
  phone: '',
  password: '',
  role: 'mfugaji',
  otp: '',
  newPassword: '',
})
const status = ref('')
const currentYear = computed(() => new Date().getFullYear())

const featureCards = [
  { icon: '💧', title: 'features.water' },
  { icon: '🐟', title: 'features.feeding' },
  { icon: '📈', title: 'features.profit' },
  { icon: '🩺', title: 'features.health' },
]

const statCards = [
  { key: 'stats.waterQuality', value: '96%' },
  { key: 'stats.feedPlanner', value: '4.8x' },
  { key: 'stats.healthAdvisor', value: '24/7' },
  { key: 'stats.profit', value: 'TOP' },
]

const languageOptions = [
  { value: 'sw', label: 'Kiswahili' },
  { value: 'en', label: 'English' },
]

function switchLanguage(lang: string) {
  locale.value = lang
}

function setTab(tab: AuthTab) {
  activeTab.value = tab
  status.value = ''
}

async function apiRequest<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await response.json()
  if (!response.ok || data.kosa) {
    throw new Error(data.ujumbe || data.message || 'Request failed')
  }

  return data as T
}

function saveToken(token: string) {
  localStorage.setItem(AUTH_KEY, token)
}

async function handleLogin() {
  try {
    const payload = {
      simu: form.value.phone,
      nywila: form.value.password,
    }

    const result = await apiRequest<{ token: string; jina: string; role: string; user_id: number }>('/ingia', payload)
    saveToken(result.token)
    isLoggedIn.value = true
    status.value = `Umeingia vizuri, ${result.jina}.`
  } catch (error) {
    status.value = error instanceof Error ? error.message : 'Imeshindwa kuingia.'
  }
}

async function handleRegister() {
  try {
    const payload = {
      jina: form.value.name,
      simu: form.value.phone,
      nywila: form.value.password,
      role: form.value.role,
    }

    const result = await apiRequest<{ ujumbe: string; user?: { user_id: number } }>('/sajili', payload)
    status.value = result.ujumbe || 'Umeandikisha vizuri.'
  } catch (error) {
    status.value = error instanceof Error ? error.message : 'Imeshindwa kujisajili.'
  }
}

async function handleResetRequest() {
  try {
    const payload = { simu: form.value.phone }
    const result = await apiRequest<{ ujumbe: string }>('/password-reset/request', payload)
    status.value = result.ujumbe || 'OTP imetumwa.'
  } catch (error) {
    status.value = error instanceof Error ? error.message : 'Imeshindwa kutuma OTP.'
  }
}

async function handleResetVerify() {
  try {
    const payload = {
      simu: form.value.phone,
      otp: form.value.otp,
      newPassword: form.value.newPassword,
    }

    const result = await apiRequest<{ ujumbe: string }>('/password-reset/verify', payload)
    status.value = result.ujumbe || 'Nywila imesasishwa.'
  } catch (error) {
    status.value = error instanceof Error ? error.message : 'Imeshindwa kubadilisha nywila.'
  }
}
</script>

<template>
  <DashboardView v-if="isLoggedIn" />

  <div v-else class="app-shell">
    <header class="topbar">
      <div class="brand-wrap" aria-label="AquaPhase brand">
        <img src="/assets/aquaphase/logo.png" alt="AquaPhase logo" class="brand-logo" />
        <div class="brand-copy">
          <strong>{{ t('brand.name') }}</strong>
          <span>{{ t('brand.subtitle') }}</span>
        </div>
      </div>

      <nav class="topnav" aria-label="Main navigation">
        <a href="#dashboard">{{ t('nav.dashboard') }}</a>
        <a href="#features">{{ t('nav.features') }}</a>
        <a href="#contact">{{ t('nav.contact') }}</a>
      </nav>

      <div class="lang-switch" aria-label="Select language">
        <label>{{ t('nav.language') }}</label>
        <div class="toggle-group">
          <button
            v-for="option in languageOptions"
            :key="option.value"
            type="button"
            :class="{ active: locale === option.value }"
            @click="switchLanguage(option.value)"
            :aria-pressed="locale === option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </header>

    <main class="content-grid">
      <section class="hero-panel" id="features">
        <div class="eyebrow">AQUAPHASE</div>
        <h1>{{ t('brand.name') }}</h1>
        <p class="hero-tagline">{{ t('brand.tagline') }}</p>

        <div class="cta-row">
          <button type="button" class="primary-btn" @click="setTab('register')">
            {{ t('auth.createAccount') }}
          </button>
          <button type="button" class="secondary-btn" @click="setTab('login')">
            {{ t('auth.signIn') }}
          </button>
        </div>

        <div class="feature-row">
          <article v-for="feature in featureCards" :key="feature.title" class="feature-card">
            <div class="feature-icon">{{ feature.icon }}</div>
            <h3>{{ t(feature.title) }}</h3>
          </article>
        </div>

        <div class="stats-row" aria-label="Product highlights">
          <div v-for="item in statCards" :key="item.key" class="stat-box">
            <span>{{ t(item.key) }}</span>
            <strong>{{ item.value }}</strong>
          </div>
        </div>
      </section>

      <section class="auth-panel" id="dashboard">
        <div class="auth-card">
          <div class="tab-row" role="tablist" aria-label="Authentication tabs">
            <button
              type="button"
              class="tab-button"
              :class="{ active: activeTab === 'login' }"
              @click="setTab('login')"
            >
              {{ t('auth.login') }}
            </button>
            <button
              type="button"
              class="tab-button"
              :class="{ active: activeTab === 'register' }"
              @click="setTab('register')"
            >
              {{ t('auth.register') }}
            </button>
            <button
              type="button"
              class="tab-button"
              :class="{ active: activeTab === 'reset' }"
              @click="setTab('reset')"
            >
              {{ t('auth.reset') }}
            </button>
          </div>

          <div v-if="activeTab === 'login'" class="form-box">
            <h2>{{ t('auth.welcome') }}</h2>
            <label>
              <span>{{ t('auth.phone') }}</span>
              <input v-model="form.phone" type="tel" placeholder="0712 345 678" />
            </label>
            <label>
              <span>{{ t('auth.password') }}</span>
              <input v-model="form.password" type="password" placeholder="••••••••" />
            </label>
            <div class="inline-row">
              <label class="checkbox-label">
                <input type="checkbox" />
                <span>{{ t('auth.remember') }}</span>
              </label>
              <button type="button" class="text-button" @click="setTab('reset')">
                {{ t('auth.forgot') }}
              </button>
            </div>
            <button type="button" class="action-button" @click="handleLogin">
              {{ t('auth.signIn') }}
            </button>
          </div>

          <div v-else-if="activeTab === 'register'" class="form-box">
            <h2>{{ t('auth.create') }}</h2>
            <label>
              <span>{{ t('auth.fullName') }}</span>
              <input v-model="form.name" type="text" placeholder="Elisa Pascal" />
            </label>
            <label>
              <span>{{ t('auth.phone') }}</span>
              <input v-model="form.phone" type="tel" placeholder="0712 345 678" />
            </label>
            <label>
              <span>{{ t('auth.password') }}</span>
              <input v-model="form.password" type="password" placeholder="Create a strong password" />
            </label>
            <label>
              <span>{{ t('auth.role') }}</span>
              <select v-model="form.role">
                <option value="mfugaji">Mfugaji</option>
                <option value="mwekezaji">Mwekezaji</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <button type="button" class="action-button" @click="handleRegister">
              {{ t('auth.createAccount') }}
            </button>
          </div>

          <div v-else class="form-box">
            <h2>{{ t('auth.secure') }}</h2>
            <label>
              <span>{{ t('auth.phone') }}</span>
              <input v-model="form.phone" type="tel" placeholder="0712 345 678" />
            </label>
            <button type="button" class="action-button" @click="handleResetRequest">
              {{ t('auth.sendOtp') }}
            </button>
            <label>
              <span>{{ t('auth.otp') }}</span>
              <input v-model="form.otp" type="text" inputmode="numeric" placeholder="123456" />
            </label>
            <label>
              <span>{{ t('auth.newPassword') }}</span>
              <input v-model="form.newPassword" type="password" placeholder="••••••••" />
            </label>
            <button type="button" class="action-button" @click="handleResetVerify">
              {{ t('auth.verifyOtp') }}
            </button>
          </div>

          <p v-if="status" class="status-banner" aria-live="polite">{{ status }}</p>
          <p class="note-banner">{{ t('auth.securityNote') }}</p>
        </div>
      </section>
    </main>

    <footer class="page-footer" id="contact">
      <div>
        <strong>{{ t('brand.name') }}</strong>
        <span>{{ t('brand.subtitle') }}</span>
      </div>
      <span>© {{ currentYear }} {{ t('footer.rights') }}</span>
    </footer>
  </div>
</template>
