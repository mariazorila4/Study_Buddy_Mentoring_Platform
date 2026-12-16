<script setup>
import SubjectCard from './SubjectCard.vue'

defineProps({
    subjects: { type: Array, required: true}
})
</script>

<template>
    <v-row>
        <v-col
            v-for="subject in subjects"
            :key="subject.id"
            cols="12" sm="6" md="4"
        >
            <SubjectCard :subject="subject" />  
        </v-col>
    </v-row>
</template>