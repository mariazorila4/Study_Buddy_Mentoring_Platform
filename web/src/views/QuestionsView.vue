<script setup>
import { ref, onMounted, watch } from 'vue'
import { useQuestionsStore } from '@/stores/questions'
import { useSubjectsStore } from '@/stores/subjects'
import QuestionList from '@/components/QuestionList.vue'

const store = useQuestionsStore()
const subjectsStore = useSubjectsStore()
const subject = ref(null) // null: every subject
const status = ref('') // '': every status

function load() {
  store.fetchQuestions({ subject: subject.value, status: status.value })
}

onMounted(() => {
  subjectsStore.fetchSubjects()
  load()
})

watch([subject, status], load)
</script>

<template>
  <v-container>
    <h1 class="text-h4 mb-4">Întrebări</h1>

    <v-row>
      <v-col cols="12" sm="6">
        <v-select
          v-model="subject"
          :items="subjectsStore.subjects"
          item-title="name"
          item-value="id"
          label="Materie"
          clearable
        />
      </v-col>
      <v-col cols="12" sm="6">
        <v-btn-toggle v-model="status" mandatory color="primary">
          <v-btn value="">Toate</v-btn>
          <v-btn value="open">Deschise</v-btn>
          <v-btn value="answered">Rezolvate</v-btn>
        </v-btn-toggle>
      </v-col>
    </v-row>

    <div v-if="store.loading" class="text-center my-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="store.error" type="error" variant="tonal">
      {{ store.error }}
      <template #append>
        <v-btn variant="text" @click="load">Reîncearcă</v-btn>
      </template>
    </v-alert>

    <p v-else-if="store.questions.length === 0" class="text-medium-emphasis">Nu există întrebări</p>

    <QuestionList v-else :questions="store.questions" />
  </v-container>
</template>
