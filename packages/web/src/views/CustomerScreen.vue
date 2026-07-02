<template>
  <div class="d-flex" style="height: 100vh; overflow: hidden; direction: ltr;">

    <!-- ── Main content — scrolls ──────────────────────────────────────── -->
    <div class="flex-grow-1 overflow-y-auto bg-background" style="direction: rtl;">

      <!-- Alert bar — own white card -->
      <div class="pa-3 pb-0">
        <alert-bar />
      </div>

      <!-- Tabs + action buttons — own white card -->
      <div class="pa-3">
        <v-card rounded="lg" elevation="1">
          <v-tabs v-model="activeTab" color="accent" bg-color="white">
            <v-tab value="screen">
              <v-icon start>mdi-chart-bar</v-icon>
              {{ t('tabs.customerScreen') }}
            </v-tab>
            <v-tab value="contacts">
              <v-icon start>mdi-account-group</v-icon>
              {{ t('tabs.contacts') }}
            </v-tab>

            <v-spacer />

            <div class="d-flex align-center ga-2 px-3">
              <span class="text-body-2 text-medium-emphasis">{{ t('actions.whatToDo') }}</span>
              <v-btn color="secondary" size="small" prepend-icon="mdi-file-document" variant="tonal">
                {{ t('actions.quote') }}
              </v-btn>
              <v-btn variant="text" size="small" prepend-icon="mdi-whatsapp" color="success">{{ t('actions.whatsapp') }}</v-btn>
              <v-btn variant="text" size="small" prepend-icon="mdi-email">{{ t('actions.mail') }}</v-btn>
              <v-btn variant="text" size="small" prepend-icon="mdi-phone">{{ t('actions.phone') }}</v-btn>
            </div>
          </v-tabs>
        </v-card>
      </div>

      <v-tabs-window v-model="activeTab">

       
        <v-tabs-window-item value="screen">
          <div class="px-3 pb-3 d-flex flex-column ga-3">

            <!-- Orange quotes banner: text first (→ RIGHT in RTL), chevron last (→ LEFT) -->
            <v-card
              color="warning"
              rounded="lg"
              class="pa-4 cursor-pointer"
              @click="openAndScrollToQuotes"
            >
              <div class="d-flex align-center justify-space-between">
                <div class="d-flex align-center ga-2 text-white font-weight-bold">
                  <v-icon>mdi-file-document-multiple</v-icon>
                  <span>{{ t('alerts.quotesBanner', { count: quotesCount }) }}</span>
                </div>
                <v-icon color="white">mdi-chevron-left</v-icon>
              </div>
            </v-card>

            <!-- KPI tiles -->
            <kpi-tiles @leads-click="openAndScrollToLeads" />

            <!-- Two-column area — no align-start so both columns stretch to same height -->
            <div class="d-flex ga-3">
              <!-- charts RIGHT (first in RTL) — overflow:hidden clips to InteractionsPanel's natural height -->
              <div class="flex-grow-1" style="overflow: hidden;">
                <charts-panel />
              </div>
              <!-- interactions LEFT (last in RTL) — defines the row height -->
              <div style="width: 320px; flex-shrink: 0;">
                <interactions-panel />
              </div>
            </div>

            <!-- Accordions -->
            <quotes-accordion ref="quotesAccordionRef" v-model="quotesOpen" />
            <leads-accordion ref="leadsAccordionRef" v-model="leadsOpen" />
            <visits-accordion />

          </div>
        </v-tabs-window-item>

       
        <v-tabs-window-item value="contacts">
          <contacts-panel />
        </v-tabs-window-item>

      </v-tabs-window>
    </div>

    <!-- Sidebar hidden — restore wrapper when RightSidebar is re-enabled -->
    <!-- <div style="width: 290px; flex-shrink: 0; height: 100vh; overflow-y: auto;"><right-sidebar /></div> -->

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAccountStore } from '@/stores/accountStore'

import AlertBar from '@/components/AlertBar.vue'
import KpiTiles from '@/components/KpiTiles.vue'
import InteractionsPanel from '@/components/InteractionsPanel.vue'
import ChartsPanel from '@/components/ChartsPanel.vue'
import QuotesAccordion from '@/components/accordions/QuotesAccordion.vue'
import LeadsAccordion from '@/components/accordions/LeadsAccordion.vue'
import VisitsAccordion from '@/components/accordions/VisitsAccordion.vue'
import ContactsPanel from '@/components/ContactsPanel.vue'

const { t } = useI18n()
const store = useAccountStore()

const activeTab = ref('screen')
const quotesOpen = ref(false)
const quotesCount = ref(3) // mock — will come from store
const quotesAccordionRef = ref<HTMLElement | null>(null)
const leadsOpen = ref(false)
const leadsAccordionRef = ref<HTMLElement | null>(null)

async function openAndScrollToQuotes() {
  quotesOpen.value = true
  await nextTick()
  ;(quotesAccordionRef.value as any)?.$el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function openAndScrollToLeads() {
  leadsOpen.value = true
  await nextTick()
  ;(leadsAccordionRef.value as any)?.$el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  const id = new URLSearchParams(window.location.search).get('id')
  if (id) store.loadAll(id)
})
</script>
