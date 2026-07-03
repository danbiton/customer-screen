<template>
  <div class="d-flex screen-root">

    <div class="flex-grow-1 overflow-y-auto bg-background screen-content">

      <div class="pa-3 pb-0">
        <alert-bar />
      </div>

      <div class="pa-3">
        <v-card>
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

            <v-card
              color="warning"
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

            <kpi-tiles @leads-click="openAndScrollToLeads" />

            <div class="d-flex ga-3">
              <div class="flex-grow-1 charts-wrapper">
                <charts-panel />
              </div>
              <div class="interactions-wrapper">
                <interactions-panel />
              </div>
            </div>

            <quotes-accordion ref="quotesAccordionRef" v-model="quotesOpen" />
            <leads-accordion ref="leadsAccordionRef" v-model="leadsOpen" />
            <visits-accordion />

          </div>
        </v-tabs-window-item>

        <v-tabs-window-item value="contacts">
          <div class="px-3 pb-3">
            <contacts-panel />
          </div>
        </v-tabs-window-item>

      </v-tabs-window>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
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

watch(activeTab, (tab) => {
  const id = new URLSearchParams(window.location.search).get('id')
  if (tab === 'contacts' && id) store.fetchContacts(id)
})
</script>

<style scoped>
.screen-root {
  height: 100vh;
  overflow: hidden;
  direction: ltr;
}

.screen-content {
  direction: rtl;
}

.charts-wrapper {
  overflow: hidden;
}

.interactions-wrapper {
  width: 320px;
  flex-shrink: 0;
}
</style>
