<script setup lang="ts">
import { ref } from 'vue';
import type { Volume } from '../models/Volume';
import { mockApi } from '../api/mock';
import FormField from './FormField.vue';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod';
import { useForm } from 'vee-validate';
import { useNumeralSystem } from '../composables/useNumeralSystem';

const { sizeUnits, getMultiplier } = useNumeralSystem();

const nameSchema = z.string('Name is required')
                    .min(1, 'Name is required')
                    .regex(/^[a-zA-Z0-9-]+$/, 'Name must contain only letters, numbers and dashes')
                    .superRefine(async (name, ctx) => {
                      try {
                        const { unique } = await mockApi.checkName(name)
                        if (!unique) {
                          ctx.addIssue({
                            code: 'custom',
                            message: 'Name is not unique',
                          })
                        }
                      } catch (error) {
                        ctx.addIssue({
                          code: 'custom',
                          message: error instanceof Error ? error.message : 'An unknown error occurred',
                        })
                      }
                    })

const schema = toTypedSchema(z.object({
  name: nameSchema,
  type: z.enum(['file', 'block']),
  size: z.number('Size is required').min(1, 'Size must be greater than 0'),
}))

const {errors: formErrors, defineField, validate } = useForm({
  validationSchema: schema,
  initialValues: {
    type: 'block',
  }
})

const [name, nameProps] = defineField('name', { validateOnInput: false, validateOnModelUpdate: false, validateOnChange: false })
const [type, typeProps] = defineField('type')
const [size, sizeProps] = defineField('size')

const result = ref<Volume | null>(null)

const isSubmitLoading = ref(false)
const sizeUnit = ref<string>('K')
const handleSubmit = async () => {
  isSubmitLoading.value = true
  const { valid } = await validate()
  isSubmitLoading.value = false
  if (!valid) return
  const multiplier = getMultiplier(sizeUnit.value)
  result.value = {
    name: name.value!,
    type: type.value!,
    sizeBytes: size.value! * multiplier,
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit()" class="volume-form">
    <FormField>
      <template #label>
        <label for="volume-name">Name</label>
      </template>
      <template #content>
        <input type="text" id="volume-name" v-model="name" v-bind="nameProps"/>
      </template>
      <template #error>
        <div class="error" id="name-error">{{ formErrors.name }}</div>
      </template>
    </FormField>


    <FormField>
      <template #label>
        <label for="volume-type">Type</label>
      </template>
      <template #content>
        <select id="volume-type" v-model="type" v-bind="typeProps">
          <option value="block">Block</option>
          <option value="file">File</option>
        </select>
      </template>
      <template #error>
        <div class="error" id="type-error">{{ formErrors.type }}</div>
      </template>
    </FormField>


    <FormField>
      <template #label>
        <label for="volume-size">Size</label>
      </template>
      <template #content>
        <input type="number" id="volume-size" v-model.number="size" v-bind="sizeProps" />
        <select id="volume-size-unit" v-model="sizeUnit">
          <option v-for="unit in sizeUnits" :key="unit.shortSymbol" :value="unit.shortSymbol">{{ unit.symbol }}</option>
        </select>
      </template>
      <template #error>
        <div class="error" id="size-error">{{ formErrors.size }}</div>
      </template>
    </FormField>

    <button type="submit">{{ isSubmitLoading ? 'Loading...' : 'Submit' }}</button>
  </form>
  <div class="result" v-if="result">
    <pre>{{ result }}</pre>
  </div>
</template>

<style scoped>
.volume-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto;
}

.flex-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.form-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  label {
    font-size: 14px;
    font-weight: bold;
    min-width: 50px;
    text-align: left;
  }
  input, select {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 5px;
    font-size: 14px;
  }
}

button {
  max-width: 100px;
  margin: 0 auto;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  background-color: #f0f0f0;
  color: #333;
  font-size: 16px;
  font-weight: bold;
}

.result {
  margin-top: 2rem;
  padding: 1rem;
  max-width: 600px;
  margin: 0 auto;
  text-align: left;
}
</style>
