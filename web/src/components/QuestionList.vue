<script setup>
import QuestionCard from './QuestionCard.vue'

defineProps({
  questions: { type: Array, required: true },
})
</script>

<template>
  <v-row>
    <v-col v-for="question in questions" :key="question.id" cols="12" md="6">
      <QuestionCard :question="question" />
    </v-col>
  </v-row>
</template>
