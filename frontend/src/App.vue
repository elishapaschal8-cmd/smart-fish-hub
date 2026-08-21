<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale, t } = useI18n()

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

function handleForm() {
  if (activeTab.value === 'login') {
    status.value = 'Login request is ready. Connect this form to /ingia in the backend.'
    return
  }

  if (activeTab.value === 'register') {
    status.value = 'Registration request is ready. Connect this form to /sajili in the backend.'
    return
  }

  status.value = 'OTP reset request is ready. Connect this form to /password-reset/request and /password-reset/verify.'
}
</script>

<template>
  <div class="app-shell">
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
            <button type="button" class="action-button" @click="handleForm">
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
            <button type="button" class="action-button" @click="handleForm">
              {{ t('auth.createAccount') }}
            </button>
          </div>

          <div v-else class="form-box">
            <h2>{{ t('auth.secure') }}</h2>
            <label>
              <span>{{ t('auth.phone') }}</span>
              <input v-model="form.phone" type="tel" placeholder="0712 345 678" />
            </label>
            <button type="button" class="action-button" @click="handleForm">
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
            <button type="button" class="action-button" @click="handleForm">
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
