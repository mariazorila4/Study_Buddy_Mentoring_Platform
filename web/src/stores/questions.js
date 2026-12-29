import { apiRequest } from '@/api/client'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useQuestionsStore = defineStore('questions', () => {
  const questions = ref([])
  const question = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // loading and error are shared: only the latest request may change the state,
  // so a slow older answer never overwrites a newer one.
  let lastRequestId = 0

  async function fetchQuestions(filters = {}) {
    const requestId = ++lastRequestId
    loading.value = true
    error.value = null
    const params = new URLSearchParams() // encodes the subject id
    if (filters.subject) params.set('subject', filters.subject)
    if (filters.status) params.set('status', filters.status)
    const query = params.toString()
    try {
      const result = await apiRequest(query ? `/questions?${query}` : '/questions')
      if (requestId === lastRequestId) questions.value = result
    } catch (err) {
      if (requestId === lastRequestId) error.value = err.message
    } finally {
      if (requestId === lastRequestId) loading.value = false
    }
  }

  async function fetchQuestion(id) {
    const requestId = ++lastRequestId
    loading.value = true
    error.value = null
    question.value = null
    try {
      const result = await apiRequest(`/questions/${encodeURIComponent(id)}`)
      if (requestId === lastRequestId) question.value = result
    } catch (err) {
      if (requestId === lastRequestId) {
        error.value = err.status === 404 ? 'Întrebarea nu există' : err.message
      }
    } finally {
      if (requestId === lastRequestId) loading.value = false
    }
  }

  return {
    questions,
    question,
    loading,
    error,
    fetchQuestions,
    fetchQuestion,
  }
})
