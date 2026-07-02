<template>
  <div class="d-flex flex-column ga-3" style="direction: rtl;">

    <!-- Standalone button — no white card wrapper -->
    <v-btn color="primary" prepend-icon="mdi-phone-plus" rounded="lg" block size="large">
      {{ t('actions.addCallLog') }}
    </v-btn>

    <!-- Card 2: Recent calls summary -->
    <v-card rounded="lg" elevation="1" class="pa-3">
      <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
        {{ t('interactions.recentCallsSummary') }}
      </div>

      <div class="d-flex flex-column ga-2">
        <v-card
          v-for="call in mockCalls"
          :key="call.id"
          rounded="lg"
          variant="outlined"
          class="pa-3"
        >
          <div class="d-flex align-center justify-space-between mb-1">
            <span class="text-caption" style="color: #8899BB;">{{ call.date }}</span>
            <span class="text-caption font-weight-bold">{{ call.rep }}</span>
          </div>
          <div class="d-flex align-start ga-1">
            <v-chip size="x-small" color="info" variant="tonal" class="mt-1" style="flex-shrink: 0;">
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

    <!-- Card 3: Recent visits summary -->
    <v-card rounded="lg" elevation="1" class="pa-3">
      <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
        {{ t('interactions.recentVisitsSummary') }}
      </div>

      <div class="d-flex flex-column ga-2">
        <v-card
          v-for="visit in mockVisits"
          :key="visit.id"
          rounded="lg"
          variant="outlined"
          class="pa-3"
        >
          <div class="d-flex align-center justify-space-between mb-1">
            <span class="text-caption" style="color: #8899BB;">{{ visit.date }}</span>
            <span class="text-caption font-weight-bold">{{ visit.rep }}</span>
          </div>
          <div class="d-flex align-start ga-1">
            <v-chip size="x-small" color="info" variant="tonal" class="mt-1" style="flex-shrink: 0;">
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
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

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
