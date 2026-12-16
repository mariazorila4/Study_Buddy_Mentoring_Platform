<script setup>
import { ref, onMounted, watch } from 'vue'
import { useSubjectsStore } from '@/stores/subjects'
import SubjectList from '@/components/SubjectList.vue'

const store = useSubjectsStore()
const year = ref(0) // 0 = "Toate": no year filter

onMounted(() => store.fetchSubjects())

watch(year, (value) => store.fetchSubjects(value))
</script>

<template>
  <v-container>
    <h1 class="text-h4 mb-4">Materii</h1>

    <v-btn-toggle v-model="year" mandatory color="primary" class="mb-4">
      <v-btn :value="0">Toate</v-btn>
      <v-btn :value="1">Anul I</v-btn>
      <v-btn :value="2">Anul II</v-btn>
      <v-btn :value="3">Anul III</v-btn>
    </v-btn-toggle>

    <div v-if="store.loading" class="text-center my-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="store.error" type="error" variant="tonal">
      {{store.error}}
      <template #append>
        <v-btn variant="text" @click="store.fetchSubjects(year)">Reîncearcă</v-btn>
      </template>
    </v-alert>

    <p v-else-if="store.subjects.length === 0" class="text-medium-emphasis">
      Nu există materii
    </p>

    <SubjectList v-else :subjects="store.subjects"/>
  </v-container>
</template>
