<template>
  <v-card rounded="lg" elevation="1" style="direction: rtl; border-right: 4px solid #06B6D4; overflow: hidden;">

    <!-- Header -->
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
            class="d-flex align-center justify-space-between pa-2 rounded"
            style="background: #F0FFFE; border: 1px solid #CFFAFE;"
          >
            <!-- name + date on RIGHT (first in RTL DOM) -->
            <div class="text-right">
              <div class="text-caption font-weight-bold">{{ lead.name }}</div>
              <!-- <div class="text-caption text-medium-emphasis">{{ lead.date }} • {{ lead.stage }}</div> -->
            </div>
            <!-- value on LEFT (last in RTL DOM) -->
            <span class="font-weight-bold text-no-wrap" style="color: #0891B2; font-size: 13px;">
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

const { leads, leadsLoading, leadsError } = storeToRefs(useAccountStore())
</script>
