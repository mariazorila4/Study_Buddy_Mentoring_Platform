import { apiRequest } from '@/api/client'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSubjectsStore = defineStore('subjects', () => {
  const subjects = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Only the latest request may change the state, so a slow older answer
  // never overwrites a newer one (a fast click on another year).
  let lastRequestId = 0

  async function fetchSubjects(year) {
    const requestId = ++lastRequestId
    loading.value = true
    error.value = null

    try {
      const response = await apiRequest(year ? '/subjects?year=' + year : '/subjects')
      if (requestId === lastRequestId) subjects.value = response
    } catch (err) {
      if (requestId === lastRequestId) error.value = err.message
    } finally {
      if (requestId === lastRequestId) loading.value = false
    }
  }

  return {
    subjects,
    loading,
    error,
    fetchSubjects,
  }
})
