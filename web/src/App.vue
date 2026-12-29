<script setup>
import { ref } from 'vue'

// null: Vuetify decides, open beside the content on wide screens, hidden on phones.
const drawer = ref(null)
</script>

<template>
  <v-app>
    <v-app-bar>
      <v-app-bar-nav-icon aria-label="Meniu" @click="drawer = !drawer" />
      <v-app-bar-title>Study Buddy</v-app-bar-title>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer">
      <v-list nav>
        <v-list-item to="/" prepend-icon="mdi-home" title="Acasă" />
        <v-list-item to="/materii" prepend-icon="mdi-book-open-variant" title="Materii" />
        <v-list-item to="/intrebari" prepend-icon="mdi-forum" title="Întrebări" />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <RouterView />
    </v-main>
  </v-app>
</template>
