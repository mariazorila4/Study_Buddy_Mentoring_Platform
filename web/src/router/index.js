import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import SubjectsView from '@/views/SubjectsView.vue'
import QuestionsView from '@/views/QuestionsView.vue'
import QuestionDetailView from '@/views/QuestionDetailView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/materii', name: 'subjects', component: SubjectsView },
    { path: '/intrebari', name: 'questions', component: QuestionsView },
    { path: '/intrebari/:id', name: 'question', component: QuestionDetailView },
  ],
})

export default router
