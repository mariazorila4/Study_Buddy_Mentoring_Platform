<script setup>
import { ref, onMounted } from 'vue'
import { apiRequest } from '@/api/client'

const status = ref('loading') // 'loading' | 'ok' | 'error'

async function checkApi() {
  status.value = 'loading'
  try {
    await apiRequest('/health')
    status.value = 'ok'
  } catch {
    status.value = 'error'
  }
}

onMounted(checkApi)
</script>

<template>
  <v-container>
    <v-progress-circular v-if="status === 'loading'" indeterminate />
    <template v-else>
      <v-alert v-if="status === 'ok'" type="success" text="API disponibil" />
      <v-alert v-else type="error" text="API indisponibil" />
      <v-btn class="mt-4" @click="checkApi">Reîncearcă</v-btn>
    </template>
  </v-container>
</template>
