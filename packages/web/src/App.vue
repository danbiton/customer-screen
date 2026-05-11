<script setup lang="ts">
/**
 * App.vue — M0 scaffold placeholder.
 *
 * M1 will replace this with <CustomerScreen> which:
 *  1. Reads ?id= from the query string
 *  2. Calls GET /api/accounts/by-display-id/:displayId on the BFF
 *  3. Fans out panel queries in parallel via TanStack Query
 *  4. Renders the full RTL Hebrew customer screen
 */
import { ref, onMounted } from 'vue';

const accountId = ref<string | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    error.value = 'Missing required query parameter: ?id=<accountDisplayId>';
    loading.value = false;
    return;
  }
  accountId.value = id;
  loading.value = false;
});
</script>

<template>
  <div class="customer-screen">
    <div v-if="loading" class="state-loading">טוען...</div>

    <div v-else-if="error" class="state-error" role="alert">
      <strong>שגיאה:</strong> {{ error }}
    </div>

    <div v-else class="state-scaffold">
      <!-- M0 placeholder — replaced in M1 with the real CustomerScreen component -->
      <p style="direction: rtl; font-family: sans-serif; padding: 1rem;">
        Customer Screen — M0 scaffold ✓
        <br />
        Account Display ID: <code>{{ accountId }}</code>
      </p>
      <h1>Hello world!</h1>
    </div>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body,
#app {
  height: 100%;
  font-family: 'Segoe UI', Arial, sans-serif;
  direction: rtl;
}

.customer-screen {
  padding: 16px;
}
</style>
