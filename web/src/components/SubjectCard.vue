<script setup>
import {computed} from 'vue'

const props=defineProps({
    subject: { type: Object, required: true}
})

const yearNames=['I', 'II', 'III']

const subtitle=computed(()=>{
    return 'Anul ' + yearNames[props.subject.year - 1]+' · Semestrul '+props.subject.semester
})
</script>

<template>
    <v-card>
        <v-card-title>{{subject.name}}</v-card-title>
        <v-card-subtitle>{{subtitle}}</v-card-subtitle>
        <v-card-text>
            <v-icon icon="mdi-help-circle-outline" />{{subject.stats?.questions ?? 0}}
            întrebări
            <v-icon icon="mdi-file-document-outline" class="ml-4" />{{subject.stats?.materials ?? 0}} materiale
        </v-card-text>
    </v-card>
</template>