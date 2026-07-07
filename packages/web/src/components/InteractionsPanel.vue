<template>
  <div class="d-flex flex-column ga-3 interactions-panel">

    <v-btn color="primary" prepend-icon="mdi-phone-plus" block size="large" @click="phoneCallOpen = true">
      {{ t('actions.addCallLog') }}
    </v-btn>

    <v-card class="pa-3">
      <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
        {{ t('interactions.recentCallsSummary') }}
      </div>

      <div class="d-flex flex-column ga-2">
        <v-card
          v-for="call in mockCalls"
          :key="call.id"
          variant="outlined"
          class="pa-3"
        >
          <div class="d-flex align-center justify-space-between mb-1">
            <span class="text-caption text-interaction-date">{{ call.date }}</span>
            <span class="text-caption font-weight-bold">{{ call.rep }}</span>
          </div>
          <div class="d-flex align-start ga-1">
            <v-chip size="x-small" color="info" variant="tonal" class="mt-1 flex-shrink-0">
              {{ t('common.ai') }}
            </v-chip>
            <p class="text-body-2 text-medium-emphasis ma-0 me-1">{{ call.summary }}</p>
          </div>
        </v-card>
      </div>

      <v-btn variant="text" size="small" color="primary" class="mt-2 px-0" append-icon="mdi-chevron-left">
        {{ t('interactions.viewAllCalls') }}
      </v-btn>
    </v-card>

    <v-card class="pa-3">
      <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
        {{ t('interactions.recentVisitsSummary') }}
      </div>

      <div class="d-flex flex-column ga-2">
        <v-card
          v-for="visit in mockVisits"
          :key="visit.id"
          variant="outlined"
          class="pa-3"
        >
          <div class="d-flex align-center justify-space-between mb-1">
            <span class="text-caption text-interaction-date">{{ visit.date }}</span>
            <span class="text-caption font-weight-bold">{{ visit.rep }}</span>
          </div>
          <div class="d-flex align-start ga-1">
            <v-chip size="x-small" color="info" variant="tonal" class="mt-1 flex-shrink-0">
              {{ t('common.ai') }}
            </v-chip>
            <p class="text-body-2 text-medium-emphasis ma-0 me-1">{{ visit.summary }}</p>
          </div>
        </v-card>
      </div>

      <v-btn variant="text" size="small" color="primary" class="mt-2 px-0" append-icon="mdi-chevron-left">
        {{ t('interactions.viewAllVisits') }}
      </v-btn>
    </v-card>

  </div>

  <phone-call-dialog v-model="phoneCallOpen" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PhoneCallDialog from '@/components/PhoneCallDialog.vue'

const { t } = useI18n()

const phoneCallOpen = ref(false)

const mockCalls = [
  {
    id: 1,
    date: '12/06/2026',
    rep: 'דני כהן',
    summary: 'לקוח שאל על מחירי ברזל לרבעון הבא, מעוניין בהצעה לפרופילים 80×80.',
  },
  {
    id: 2,
    date: '05/06/2026',
    rep: 'שירה לוי',
    summary: 'עדכון על עיכוב בהובלה, לקוח ביקש פיצוי על איחור. הועבר למנהל.',
  },
]

const mockVisits = [

  {
    id: 1,
    date: '20/06/2026',
    rep: 'מוטי אברמוב',
    summary: 'ביקור במחסן — לקוח הראה נזקים בסחורה שהתקבלה, צולמו תמונות.',
  },
]
</script>

<style scoped>
.interactions-panel {
  direction: rtl;
}
</style>

