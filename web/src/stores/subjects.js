import {apiRequest} from "@/api/client";
import {defineStore} from "pinia";
import {ref} from "vue";

export const useSubjectsStore = defineStore('subjects', () => {
  const subjects = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchSubjects(year) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiRequest(year ? '/subjects?year=' + year : '/subjects');
      subjects.value = response;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  return {
    subjects,
    loading,
    error,
    fetchSubjects
  };
});