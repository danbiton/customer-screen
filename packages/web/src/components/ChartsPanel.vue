<template>
  <v-card class="pa-3 charts-card">

    <div class="d-flex align-center ga-2 mb-2">
      <v-icon color="primary" size="20">mdi-chart-bar</v-icon>
      <span class="text-subtitle-2 font-weight-bold">{{ t('charts.salesAndProducts') }}</span>
    </div>

    <div class="d-flex ga-4">

      <div class="d-flex flex-column ga-2 charts-col">

        <div>
          <div class="text-caption font-weight-bold mb-3">{{ t('charts.salesVsQuotes') }}</div>
          <div class="d-flex ga-4 bar-chart-row">
            <div
              v-for="group in barData"
              :key="group.label"
              class="d-flex flex-column align-center flex-grow-1"
            >
              <div class="d-flex ga-1 justify-center bar-group">

                <div class="bar-col">
                  <span class="bar-label text-warning">₪{{ group.quotesLabel }}</span>
                  <div class="bar-fill bar-fill-warning" :style="{ height: group.quotesHeight+'px' }" />
                </div>

                <div class="bar-col">
                  <span class="bar-label text-success">₪{{ group.salesLabel }}</span>
                  <div class="bar-fill bar-fill-success" :style="{ height: group.salesHeight+'px' }" />
                </div>
              </div>
              <div class="text-caption text-medium-emphasis font-weight-bold mt-1">{{ group.label }}</div>
            </div>
          </div>
          <div class="d-flex flex-column ga-1 mt-2">
            <div class="d-flex ga-3">
              <div class="d-flex align-center ga-1">
                <div class="legend-dot legend-dot-warning" />
                <span class="text-caption">{{ t('charts.quotes') }}</span>
              </div>
              <div class="d-flex align-center ga-1">
                <div class="legend-dot legend-dot-success" />
                <span class="text-caption">{{ t('charts.sales') }}</span>
              </div>
            </div>
            <span class="text-caption text-error font-weight-bold">↓ {{ t('charts.salesChange') }}: -29%</span>
          </div>
        </div>

        <div>
          <div class="text-caption font-weight-bold mb-2">{{ t('charts.productDistribution') }}</div>
          <div class="d-flex align-center ga-3">
            <div class="donut-wrapper">
              <svg width="150" height="150" viewBox="0 0 42 42" class="donut-svg">
                <circle cx="21" cy="21" r="15.91" fill="none" stroke="#F3F4F6" stroke-width="7" />
                <circle
                  v-for="(seg,i) in donutSegments"
                  :key="i"
                  cx="21" cy="21" r="15.91" fill="none"
                  :stroke="seg.color"
                  stroke-width="7"
                  :stroke-dasharray="`${seg.dash} ${100-seg.dash}`"
                  :stroke-dashoffset="seg.offset"
                />
              </svg>
              <div class="donut-center">
                <span class="text-9 text-muted-text">{{ t('charts.total') }}</span>
                <span class="text-body-2 font-weight-bold">{{ donutCategories.length }}</span>
                <span class="text-9 text-muted-text">{{ t('charts.categories') }}</span>
              </div>
            </div>
            <div class="d-flex flex-column ga-1 flex-grow-1">
              <div v-for="cat in donutCategories" :key="cat.label" class="d-flex align-center ga-1">
                <div class="legend-dot" :style="{ background: cat.color }" />
                <span class="legend-label">{{ cat.label }}</span>
                <span class="legend-pct">{{ cat.pct }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <v-divider vertical />

      <div class="charts-col">

        <div class="mb-3">
          <div class="d-flex align-center ga-1 mb-2">
            <v-icon size="14" color="warning">mdi-lightbulb-outline</v-icon>
            <span class="text-caption font-weight-bold">{{ t('opportunities.unrealized') }}</span>
          </div>
          <div class="text-caption text-medium-emphasis mb-2 text-10">{{ t('opportunities.unrealizedSubtitle') }}</div>

          <div class="d-flex flex-column ga-1">
            <div
              v-for="item in unrealizedItems"
              :key="item.id"
              class="pa-2 rounded bg-opportunity-warn-bg opportunity-warn-item"
            >
              <div class="d-flex align-center justify-space-between ga-1 mb-1">
                <v-btn size="x-small" variant="tonal" color="warning" class="btn-offer">
                  {{ t('actions.offerToCustomer') }}
                </v-btn>
                <span class="text-caption font-weight-bold text-error">₪{{ item.value.toLocaleString('he-IL') }}</span>
              </div>
              <div class="text-caption font-weight-bold item-name">{{ item.name }}</div>
              <div class="text-caption text-medium-emphasis item-detail">{{ item.reason }}</div>
            </div>
          </div>

          <v-btn variant="text" size="x-small" color="primary" class="mt-1 px-0" prepend-icon="mdi-chevron-down">
            {{ t('actions.showMore') }} (1)
          </v-btn>
        </div>

        <v-divider class="mb-3" />

        <div>
          <div class="d-flex align-center ga-1 mb-2">
            <v-icon size="14" color="success">mdi-lightbulb-outline</v-icon>
            <span class="text-caption font-weight-bold">{{ t('opportunities.whatElseToOffer') }}</span>
          </div>
          <div class="text-caption text-medium-emphasis mb-2 text-10">{{ t('opportunities.whatElseSubtitle') }}</div>

          <div class="d-flex flex-column ga-1">
            <div
              v-for="item in whatElseItems"
              :key="item.id"
              class="pa-2 rounded bg-opportunity-success-bg opportunity-success-item"
            >
              <div class="d-flex align-center justify-space-between ga-1 mb-1">
                <v-btn size="x-small" variant="tonal" color="success" class="btn-offer">
                  {{ t('actions.offerToCustomer') }}
                </v-btn>
                <span class="text-caption font-weight-bold text-right">{{ item.name }}</span>
              </div>
              <div class="text-caption text-medium-emphasis item-detail">{{ item.note }}</div>
            </div>
          </div>

          <v-btn variant="text" size="x-small" color="primary" class="mt-1 px-0" prepend-icon="mdi-chevron-down">
            {{ t('actions.showMore') }} (3)
          </v-btn>
        </div>

      </div>

    </div>

  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// Heights in px, proportional to max value (2000K → 110px)
const barData = [
  { label: '2025', quotesHeight: 55,  salesHeight: 47,  salesLabel: '850K',  quotesLabel: '1000K' },
  { label: '2026', quotesHeight: 110, salesHeight: 106, salesLabel: '1925K', quotesLabel: '2000K' },
]

const donutCategories = [
  { label: 'Aluminum - Aerospace', pct: 74, color: '#3B82F6' },
  { label: 'Titanium',             pct: 19, color: '#7C3AED' },
  { label: 'Superalloys',          pct: 4,  color: '#A78BFA' },
  { label: 'Stainless Steel',      pct: 3,  color: '#22C55E' },
]

const donutSegments = computed(() => {
  let accumulated = 0
  return donutCategories.map(cat => {
    const offset = 100 - accumulated
    accumulated += cat.pct
    return { color: cat.color, dash: cat.pct, offset }
  })
})

const unrealizedItems = [
  { id: 1, name: 'קשיחים ניראסטה A4 לתעופה, מוטות הברגה', reason: 'מחיר גבוה מול מתחרה (Hilti)', value: 125000 },
  { id: 2, name: 'PEEK – רכיבי פלסטיק הנדסי לרחפנים',     reason: 'לקוח דחה לרבעון הבא',          value: 87000  },
]

const whatElseItems = [
  { id: 1, name: 'קשיחים תעופתיים (Fasteners)', note: '92% מלקוחות תעופה קונים קשיחי תעופה איתנו – אלתא לא' },
  { id: 2, name: 'פלסטיק הנדסי PEEK',           note: 'כל יצרני הרחפנים בתעשייה קונים PEEK לרכיבים קלים' },
]
</script>

<style scoped>
.charts-card {
  direction: rtl;
}

.charts-col {
  flex: 1;
  min-width: 0;
}

.bar-chart-row {
  direction: ltr;
  align-items: flex-end;
}

.bar-group {
  height: 120px;
  align-items: flex-end;
}

.bar-col {
  flex: 1;
  max-width: 36px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
}

.bar-label {
  font-size: 9px;
  font-weight: 700;
  margin-bottom: 3px;
  white-space: nowrap;
}

.bar-fill {
  width: 100%;
  border-radius: 4px 4px 0 0;
}

.bar-fill-warning {
  background: rgb(var(--v-theme-warning));
}

.bar-fill-success {
  background: rgb(var(--v-theme-success));
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-dot-warning {
  background: rgb(var(--v-theme-warning));
}

.legend-dot-success {
  background: rgb(var(--v-theme-success));
}

.donut-wrapper {
  position: relative;
  width: 150px;
  height: 150px;
  flex-shrink: 0;
}

.donut-svg {
  transform: rotate(-90deg);
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.text-9 {
  font-size: 9px;
}

.legend-label {
  font-size: 10px;
  flex-grow: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-pct {
  font-size: 10px;
  font-weight: 700;
}

.text-10 {
  font-size: 10px;
}

.opportunity-warn-item {
  border: 1px solid rgb(var(--v-theme-opportunity-warn-border));
}

.opportunity-success-item {
  border: 1px solid rgb(var(--v-theme-opportunity-success-border));
}

.btn-offer {
  font-size: 10px;
  height: 22px;
}

.item-name {
  text-align: right;
  line-height: 1.3;
}

.item-detail {
  text-align: right;
  font-size: 10px;
}
</style>
