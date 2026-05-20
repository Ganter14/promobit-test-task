<script setup lang="ts">
import VolumeForm from './components/VolumeForm.vue'
import { useNumeralSystem } from './composables/useNumeralSystem'

const { numeralSystem } = useNumeralSystem()
</script>

<template>
  <main>
    <div class="numeral-system-selector">
      <label for="numeral-system">Система измерения</label>
      <select id="numeral-system" v-model="numeralSystem">
        <option value="decimal">Десятичная</option>
        <option value="binary">Двоичная</option>
      </select>
    </div>
    <h1>Volume Form</h1>
    <VolumeForm />
  </main>
</template>
