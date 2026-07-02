<template>
  <v-card class="leads-card">

    <div class="d-flex align-center pa-3 cursor-pointer" @click="emit('update:modelValue', !modelValue)">
      <div class="d-flex align-center ga-2 flex-grow-1">
        <v-icon color="info" size="20">mdi-target</v-icon>
        <span class="text-subtitle-2 font-weight-bold">{{ t('accordions.openLeads') }} ({{ leads.length }})</span>
        <span class="text-caption text-medium-emphasis ms-1">– {{ t('accordions.openOnClick') }}</span>
      </div>
      <v-icon size="20" color="info">{{ modelValue ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
    </div>

    <v-expand-transition>
      <div v-if="modelValue">
        <v-divider />
        <div class="pa-3 d-flex flex-column ga-2">
          <div
            v-for="lead in leads"
            :key="lead.id"
            class="d-flex align-center justify-space-between pa-2 rounded bg-leads-row-bg lead-row"
          >
            <div class="text-right">
              <div class="text-caption font-weight-bold">{{ lead.name }}</div>
            </div>
            <span class="font-weight-bold text-no-wrap text-leads-amount lead-amount">
              ₪{{ lead.expectedRevenueAmount?.content?.toLocaleString('he-IL') }}
            </span> 
          </div>
        </div>
      </div>
    </v-expand-transition>

  </v-card>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useAccountStore } from '@/stores/accountStore'

const { t } = useI18n()

defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [val: boolean] }>()

const { leads } = storeToRefs(useAccountStore())
</script>

<style scoped>
.leads-card {
  direction: rtl;
  border-right: 4px solid rgb(var(--v-theme-accent));
  overflow: hidden;
}

.lead-row {
  border: 1px solid rgb(var(--v-theme-leads-row-border));
}

.lead-amount {
  font-size: 13px;
}
</style>
