<template>
  <v-card rounded="lg" elevation="1" class="pa-3" style="direction: rtl;">

    <!-- Title -->
    <div class="d-flex align-center ga-2 mb-2">
      <v-icon color="primary" size="20">mdi-chart-bar</v-icon>
      <span class="text-subtitle-2 font-weight-bold">{{ t('charts.salesAndProducts') }}</span>
    </div>

    <!-- Two columns: charts RIGHT fixed-width, opportunities LEFT flex-grow -->
    <div class="d-flex ga-4">

      <!-- RIGHT: bar chart + donut — equal half -->
      <div class="d-flex flex-column ga-2" style="flex: 1; min-width: 0;">

        <!-- Bar chart -->
        <div>
          <div class="text-caption font-weight-bold mb-3">{{ t('charts.salesVsQuotes') }}</div>
          <!-- direction:ltr → 2025 on left, 2026 on right; px heights avoid % resolution bug in flex -->
          <div class="d-flex ga-4" style="direction: ltr; align-items: flex-end;">
            <div
              v-for="group in barData"
              :key="group.label"
              class="d-flex flex-column align-center flex-grow-1"
            >
              <!-- bar pair — explicit px heights, justify-end grows bars from bottom -->
              <div class="d-flex ga-1 justify-center" style="height:120px; align-items:flex-end;">
                
                <div style="flex:1; max-width:36px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%;">
                  <span style="font-size:9px; color:#F59E0B; font-weight:700; margin-bottom:3px; white-space:nowrap;">₪{{ group.quotesLabel }}</span>
                  <div :style="{ height: group.quotesHeight+'px', background:'#F59E0B', width:'100%', borderRadius:'4px 4px 0 0' }" />
                </div>
               
                <div style="flex:1; max-width:36px; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%;">
                  <span style="font-size:9px; color:#22C55E; font-weight:700; margin-bottom:3px; white-space:nowrap;">₪{{ group.salesLabel }}</span>
                  <div :style="{ height: group.salesHeight+'px', background:'#22C55E', width:'100%', borderRadius:'4px 4px 0 0' }" />
                </div>
              </div>
              <div class="text-caption text-medium-emphasis font-weight-bold mt-1">{{ group.label }}</div>
            </div>
          </div>
          <!-- Legend: dots first, change text below -->
          <div class="d-flex flex-column ga-1 mt-2">
            <div class="d-flex ga-3">
              <div class="d-flex align-center ga-1">
                <div style="width:10px;height:10px;background:#F59E0B;border-radius:2px;" />
                <span class="text-caption">{{ t('charts.quotes') }}</span>
              </div>
              <div class="d-flex align-center ga-1">
                <div style="width:10px;height:10px;background:#22C55E;border-radius:2px;" />
                <span class="text-caption">{{ t('charts.sales') }}</span>
              </div>
            </div>
            <span class="text-caption text-error font-weight-bold">↓ {{ t('charts.salesChange') }}: -29%</span>
          </div>
        </div>

        <!-- Donut chart -->
        <div>
          <div class="text-caption font-weight-bold mb-2">{{ t('charts.productDistribution') }}</div>
          <div class="d-flex align-center ga-3">
            <!-- Donut SVG (first in RTL = right) -->
            <div style="position:relative; width:150px; height:150px; flex-shrink:0;">
              <svg width="150" height="150" viewBox="0 0 42 42" style="transform:rotate(-90deg);">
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
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
                <span style="font-size:9px;color:#6B7280;">{{ t('charts.total') }}</span>
                <span class="text-body-2 font-weight-bold">{{ donutCategories.length }}</span>
                <span style="font-size:9px;color:#6B7280;">{{ t('charts.categories') }}</span>
              </div>
            </div>
            <!-- Legend (last in RTL = left) -->
            <div class="d-flex flex-column ga-1 flex-grow-1">
              <div v-for="cat in donutCategories" :key="cat.label" class="d-flex align-center ga-1">
                <div :style="{ width:'8px', height:'8px', background:cat.color, borderRadius:'2px', flexShrink:0 }" />
                <span style="font-size:10px; flex-grow:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">{{ cat.label }}</span>
                <span style="font-size:10px; font-weight:700;">{{ cat.pct }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <v-divider vertical />

      <!-- LEFT: opportunities — equal half -->
      <div style="flex: 1; min-width: 0;">

       
        <div class="mb-3">
          <div class="d-flex align-center ga-1 mb-2">
            <v-icon size="14" color="warning">mdi-lightbulb-outline</v-icon>
            <span class="text-caption font-weight-bold">{{ t('opportunities.unrealized') }}</span>
          </div>
          <div class="text-caption text-medium-emphasis mb-2" style="font-size:10px;">{{ t('opportunities.unrealizedSubtitle') }}</div>

          <div class="d-flex flex-column ga-1">
            <div
              v-for="item in unrealizedItems"
              :key="item.id"
              class="pa-2 rounded"
              style="border: 1px solid #FED7AA; background:#FFF8F0;"
            >
              <div class="d-flex align-center justify-space-between ga-1 mb-1">
                <v-btn size="x-small" variant="tonal" color="warning" style="font-size:10px; height:22px;">
                  {{ t('actions.offerToCustomer') }}
                </v-btn>
                <span class="text-caption font-weight-bold text-error">₪{{ item.value.toLocaleString('he-IL') }}</span>
              </div>
              <div class="text-caption font-weight-bold" style="text-align:right; line-height:1.3;">{{ item.name }}</div>
              <div class="text-caption text-medium-emphasis" style="text-align:right; font-size:10px;">{{ item.reason }}</div>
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
          <div class="text-caption text-medium-emphasis mb-2" style="font-size:10px;">{{ t('opportunities.whatElseSubtitle') }}</div>

          <div class="d-flex flex-column ga-1">
            <div
              v-for="item in whatElseItems"
              :key="item.id"
              class="pa-2 rounded"
              style="border: 1px solid #BBF7D0; background:#F0FFF4;"
            >
              <div class="d-flex align-center justify-space-between ga-1 mb-1">
                <v-btn size="x-small" variant="tonal" color="success" style="font-size:10px; height:22px;">
                  {{ t('actions.offerToCustomer') }}
                </v-btn>
                <span class="text-caption font-weight-bold" style="text-align:right;">{{ item.name }}</span>
              </div>
              <div class="text-caption text-medium-emphasis" style="text-align:right; font-size:10px;">{{ item.note }}</div>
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
