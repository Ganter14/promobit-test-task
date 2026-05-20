<template>
  <div class="form-field-container">
    <div class="form-field">
      <div class="label"><slot name="label" /></div>

      <div class="content"><slot name="content" /></div>
    </div>

    <div class="error"><slot name="error" /></div>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.label {
  font-size: 14px;
  font-weight: bold;
  min-width: 50px;
  text-align: left;
}

.error {
  color: red;
  font-size: 12px;
  font-weight: bold;
  text-align: left;
  margin-top: 0.5rem;
}
</style>
