<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionsStore } from '@/stores/questions'

const store = useQuestionsStore()
const id = useRoute().params.id

function load() {
  store.fetchQuestion(id)
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('ro-RO')
}

onMounted(load)
</script>

<template>
  <v-container>
    <div v-if="store.loading" class="text-center my-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="store.error" type="error" variant="tonal">
      {{ store.error }}
      <template #append>
        <v-btn variant="text" @click="load">Reîncearcă</v-btn>
      </template>
    </v-alert>

    <template v-else-if="store.question">
      <h1 class="text-h5 mb-2">{{ store.question.title }}</h1>
      <div class="mb-2">
        <v-chip size="small" class="mr-2">{{ store.question.subject?.name }}</v-chip>
        <v-chip :color="store.question.status === 'answered' ? 'success' : 'primary'" size="small">
          {{ store.question.status === 'answered' ? 'Rezolvată' : 'Deschisă' }}
        </v-chip>
      </div>
      <p class="text-medium-emphasis mb-4">
        {{ store.question.author?.displayName ?? 'Anonim' }} ·
        {{ formatDate(store.question.createdAt) }}
      </p>
      <p class="question-body mb-6">{{ store.question.body }}</p>

      <h2 class="text-h6 mb-2">Răspunsuri ({{ store.question.answers.length }})</h2>
      <p v-if="store.question.answers.length === 0" class="text-medium-emphasis">
        Nu există răspunsuri
      </p>
      <!-- In the API's order: accepted first, then the most voted. -->
      <v-card v-for="answer in store.question.answers" :key="answer.id" class="mb-3">
        <v-card-subtitle class="pt-3">
          {{ answer.author?.displayName }} · {{ answer.author?.role }} · {{ answer.votes }} voturi
          <v-chip
            v-if="answer.id === store.question.acceptedAnswerId"
            color="success"
            size="small"
            class="ml-2"
          >
            Acceptat
          </v-chip>
        </v-card-subtitle>
        <v-card-text class="question-body">{{ answer.body }}</v-card-text>
      </v-card>
    </template>
  </v-container>
</template>

<style scoped>
/* keeps the line breaks the author typed */
.question-body {
  white-space: pre-line;
}
</style>
