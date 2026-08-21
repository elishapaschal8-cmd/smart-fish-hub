<script setup lang="ts">
import { computed, ref } from 'vue'

const sidebarItems = [
  { label: 'Overview', icon: '⌂', active: true },
  { label: 'Water', icon: '💧' },
  { label: 'Feed', icon: '🐟' },
  { label: 'Health', icon: '🩺' },
  { label: 'Profit', icon: '📈' },
]

const overviewCards = [
  { title: 'Water Quality', value: '96%', status: 'Excellent', tone: 'good' },
  { title: 'Feed Intake', value: '4.8x', status: 'Optimized', tone: 'good' },
  { title: 'Fish Health', value: '87%', status: 'Stable', tone: 'neutral' },
  { title: 'Profit Margin', value: '31%', status: 'Healthy', tone: 'good' },
]

const actionCards = [
  { title: 'Water test', icon: '💧', detail: 'Check oxygen, pH and temperature' },
  { title: 'Feed planner', icon: '🐟', detail: 'Plan feed by biomass and temperature' },
  { title: 'Vet assistant', icon: '🩺', detail: 'Ask disease diagnosis and treatment' },
  { title: 'Profit report', icon: '📊', detail: 'See cost and harvest performance' },
]

const trendData = [42, 54, 49, 62, 58, 71, 68]
const currentMonth = computed(() => new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }))
const userName = ref('Elipa')
</script>

<template>
  <div class="dashboard-shell">
    <aside class="sidebar">
      <div class="brand-block">
        <img src="/assets/aquaphase/logo.png" alt="AquaPhase logo" />
        <div>
          <strong>AquaPhase</strong>
          <span>Farm control</span>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Dashboard menu">
        <button v-for="item in sidebarItems" :key="item.label" :class="['nav-item', { active: item.active }]" type="button">
          <span>{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="avatar">E</div>
        <div>
          <strong>{{ userName }}</strong>
          <span>Farm Manager</span>
        </div>
      </div>
    </aside>

    <main class="dashboard-main">
      <header class="top-row">
        <div>
          <p class="eyebrow">Dashboard</p>
          <h1>Welcome back, {{ userName }}</h1>
        </div>
        <button type="button" class="primary-btn">+ New record</button>
      </header>

      <section class="overview-grid">
        <article v-for="card in overviewCards" :key="card.title" :class="['overview-card', card.tone]">
          <span>{{ card.title }}</span>
          <strong>{{ card.value }}</strong>
          <small>{{ card.status }}</small>
        </article>
      </section>

      <section class="content-grid">
        <div class="panel analytics-panel">
          <div class="panel-header">
            <h2>Production trend</h2>
            <span>{{ currentMonth }}</span>
          </div>
          <div class="chart" aria-label="Production trend chart">
            <div v-for="(value, index) in trendData" :key="index" :style="{ height: `${value}%` }" class="bar" :title="`${value}%`"></div>
          </div>
        </div>

        <div class="panel tasks-panel">
          <div class="panel-header">
            <h2>Quick actions</h2>
          </div>
          <div class="action-list">
            <button v-for="card in actionCards" :key="card.title" type="button" class="action-item">
              <span class="action-icon">{{ card.icon }}</span>
              <span>
                <strong>{{ card.title }}</strong>
                <small>{{ card.detail }}</small>
              </span>
            </button>
          </div>
        </div>
      </section>

      <section class="panel bottom-panel">
        <div class="panel-header">
          <h2>Operations summary</h2>
          <span>Today</span>
        </div>
        <div class="summary-grid">
          <div>
            <label>Oxygen</label>
            <strong>6.4 mg/L</strong>
            <small>Good range</small>
          </div>
          <div>
            <label>Temperature</label>
            <strong>28.2°C</strong>
            <small>Stable</small>
          </div>
          <div>
            <label>Feed</label>
            <strong>92 kg</strong>
            <small>Recommended</small>
          </div>
          <div>
            <label>Expected harvest</label>
            <strong>1.4 t</strong>
            <small>Next cycle</small>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
