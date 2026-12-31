<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    tone?: 'good' | 'neutral' | 'warning'
  }>(),
  { tone: 'neutral' },
)
</script>

<template>
  <article :class="['stat-tile', tone]">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
  </article>
</template>
