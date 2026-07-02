<template>
  <v-sheet color="white" class="pa-3 d-flex flex-column ga-2" elevation="1">

    <!-- Row 1: label + alert chips -->
    <div class="d-flex align-center flex-wrap ga-2">

     
      <div class="d-flex align-center ga-1 text-error font-weight-bold text-body-2">
        <v-icon color="error" size="18">mdi-alert-outline</v-icon>
        {{ t('alerts.title') }}
      </div>

     
      <v-chip
        variant="tonal"
        color="error"
        size="small"
        prepend-icon="mdi-shield-alert-outline"
        class="font-weight-medium"
      >
        {{ t('alerts.noSellWithoutApproval') }}
      </v-chip>

      
      <v-chip
        variant="tonal"
        color="deep-orange"
        size="small"
        prepend-icon="mdi-file-alert-outline"
        class="font-weight-medium"
      >
        {{ t('alerts.obligoExceeded') }}
      </v-chip>

      
      <v-chip
        variant="tonal"
        color="info"
        size="small"
        prepend-icon="mdi-truck-outline"
        class="font-weight-medium"
      >
        {{ t('alerts.deliveryToday') }}
      </v-chip>

    </div>

    <!-- Row 2: agreements + open orders chip -->
    <div class="d-flex">
      <v-chip
        variant="tonal"
        color="deep-purple-lighten-1"
        size="small"
        prepend-icon="mdi-file-document-outline"
        append-icon="mdi-chevron-down"
        class="font-weight-medium"
      >
        {{ agreements }} {{ t('alerts.agreements') }} • {{ openOrders }} {{ t('alerts.openOrders') }}
      </v-chip>
    </div>

  </v-sheet>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// Mock data — will come from store later
const agreements = 3
const openOrders = 2
</script>
