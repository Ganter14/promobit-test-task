<script setup lang="ts">
import VolumeForm from './components/VolumeForm.vue'
import { useNumeralSystem } from './composables/useNumeralSystem'

const { numeralSystem } = useNumeralSystem()
</script>

<template>
  <main>
    <div class="numeral-system-selector">
      <label for="numeral-system">Numeral System</label>
      <select id="numeral-system" v-model="numeralSystem">
        <option value="decimal">Decimal</option>
        <option value="binary">Binary</option>
      </select>
    </div>
    <h1>Volume Form</h1>
    <VolumeForm />
  </main>
</template>
