<script setup>
import { computed } from 'vue'

const props = defineProps({
  question: { type: Object, required: true },
})

const isAnswered = computed(() => props.question.status === 'answered')
const date = computed(() => new Date(props.question.createdAt).toLocaleDateString('ro-RO'))
</script>

<template>
  <v-card :to="`/intrebari/${question.id}`">
    <v-card-title class="text-wrap">{{ question.title }}</v-card-title>
    <v-card-subtitle>{{ question.subject?.name }}</v-card-subtitle>
    <v-card-text>
      <v-chip :color="isAnswered ? 'success' : 'primary'" size="small" class="mr-2">
        {{ isAnswered ? 'Rezolvată' : 'Deschisă' }}
      </v-chip>
      {{ question.author?.displayName ?? 'Anonim' }} · {{ date }} ·
      {{ question.stats?.answers ?? 0 }} răspunsuri
    </v-card-text>
  </v-card>
</template>
