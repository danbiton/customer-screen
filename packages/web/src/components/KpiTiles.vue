<template>
  <div class="d-flex ga-3">

    <!-- RIGHT in RTL: Sales vs Quotes — light pink -->
    <v-card rounded="lg" elevation="1" class="flex-grow-1 pa-4" style="background: #FFF0F0;">
      <div class="text-caption text-medium-emphasis mb-2">{{ t('kpi.salesVsQuotes') }}</div>
      <div class="text-h4 font-weight-bold text-error">{{ salesRatio }}%</div>
      <div class="text-caption mt-2 text-medium-emphasis">
        {{ t('kpi.vsPreviousYear') }} 85%
        <span class="text-error font-weight-bold">(-55%)</span>
      </div>
    </v-card>

    <!-- Last Purchase — white -->
    <v-card rounded="lg" elevation="1" class="flex-grow-1 pa-4 text-center">
      <div class="text-caption text-medium-emphasis mb-2">{{ t('kpi.lastPurchase') }}</div>
      <div class="d-flex align-center justify-center ga-1">
        <span class="text-h4 font-weight-bold" style="color: #3B82F6;">{{ lastPurchaseDays }}</span>
        <span class="text-body-2 font-weight-medium" style="color: #3B82F6;">{{ t('kpi.days') }}</span>
      </div>
      <div class="text-caption text-medium-emphasis mt-2">{{ lastPurchaseDate }}</div>
    </v-card>

    <!-- Open Leads — white -->
    <v-card rounded="lg" elevation="1" class="flex-grow-1 pa-4 text-center cursor-pointer" @click="emit('leadsClick')">
      <div class="text-caption text-medium-emphasis mb-2">{{ t('kpi.openLeads') }}</div>
      <div class="text-h4 font-weight-bold" style="color: #3B82F6;">{{ leads }}</div>
      <div class="text-caption text-primary mt-2">{{ t('kpi.clickForDetails') }} →</div>
    </v-card>

    <!-- LEFT in RTL: Potential — light purple -->
    <v-card rounded="lg" elevation="1" class="flex-grow-1 pa-4" style="background: #F3EEFF;">
      <div class="d-flex align-start ga-3">
        <div class="flex-grow-1">
          <div class="text-body-2 font-weight-bold mb-1" style="color: #7C3AED;">
            {{ t('kpi.potential_label', { amount: '2M₪' }) }}
          </div>
          <div class="text-caption mt-2">
            {{ t('kpi.buys') }} <span class="font-weight-bold" style="color: #7C3AED;">₪1,500,000</span>
            • {{ t('kpi.canBuyMore') }} <span class="font-weight-bold" style="color: #7C3AED;">₪500,000</span>
          </div>
          <div class="text-caption text-medium-emphasis mt-1">{{ t('kpi.calculatedBy12Months') }}</div>
        </div>
        <v-avatar color="primary" size="36" rounded="lg">
          <span class="text-white font-weight-bold">A</span>
        </v-avatar>
      </div>
    </v-card>

  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const emit = defineEmits(['leadsClick'])

// Mock data — will come from store later
const leads = 5
const lastPurchaseDays = 29
const lastPurchaseDate = '2026-03-28'
const salesRatio = 30
</script>
