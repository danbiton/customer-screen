<template>
  <v-card class="quotes-card">

    <div class="d-flex align-center pa-3 cursor-pointer" @click="emit('update:modelValue', !modelValue)">
      <div class="d-flex align-center ga-2 flex-grow-1">
        <v-icon color="warning" size="20">mdi-file-document-outline</v-icon>
        <span class="text-subtitle-2 font-weight-bold">{{ t('accordions.quotesTracking') }} ({{ quotes.length }})</span>
        <span class="text-caption text-medium-emphasis ms-1">– {{ t('accordions.openOnClick') }}</span>
      </div>
      <v-icon size="20" color="warning">{{ modelValue ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
    </div>

    <v-expand-transition>
      <div v-if="modelValue">
        <v-divider />
        <v-table density="compact">
          <thead>
            <tr class="bg-table-header">
              <th class="text-right text-caption font-weight-bold">{{ t('quotesTable.quoteNumber') }}</th>
              <th class="text-right text-caption font-weight-bold">{{ t('quotesTable.trackingDate') }}</th>
              <th class="text-right text-caption font-weight-bold">{{ t('quotesTable.quoteValue') }}</th>
              <th class="text-right text-caption font-weight-bold">{{ t('quotesTable.responsible') }}</th>
              <th class="text-right text-caption font-weight-bold col-reason">{{ t('quotesTable.reason') }}</th>
              <th class="text-right text-caption font-weight-bold col-response">{{ t('quotesTable.response') }}</th>
              <th class="text-right text-caption font-weight-bold">{{ t('quotesTable.followUp') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="quote in quotes" :key="quote.id">
              <td class="text-primary font-weight-bold text-12">{{ quote.number }}</td>
              <td>
                <input
                  type="date"
                  :value="quote.date"
                  class="date-input"
                />
              </td>
              <td class="text-error font-weight-bold text-no-wrap text-12">
                ₪{{ quote.value.toLocaleString('he-IL') }}
              </td>
              <td class="text-12">{{ quote.responsible }}</td>
              <td>
                <v-select
                  v-model="quote.reason"
                  :items="reasonOptions"
                  density="compact"
                  variant="outlined"
                  hide-details
                  :placeholder="t('quotesTable.reason')"
                  class="text-12"
                />
              </td>
              <td>
                <v-select
                  v-model="quote.response"
                  :items="responseOptions"
                  density="compact"
                  variant="outlined"
                  hide-details
                  class="text-12"
                />
              </td>
              <td>
                <div class="d-flex align-center ga-1">
                  <v-btn size="x-small" variant="outlined" color="warning" icon="mdi-bell-ring-outline" density="compact" />
                  <v-btn size="x-small" variant="outlined" color="error" icon="mdi-minus" density="compact" />
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>
    </v-expand-transition>

  </v-card>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { reactive } from 'vue'

defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [val: boolean] }>()

const { t } = useI18n()

const reasonOptions = [
  'מחיר גבוה מול מתחרה',
  'לא מתאים מבחינה טכנית',
  'לקוח דחה לרבעון הבא',
  'אין תקציב כרגע',
  'אחר',
]

const responseOptions = [
  'ממתין לאישור',
  'בהמשך עם הלקוח',
  'בוטל',
  'בטיפול',
]

const quotes = reactive([
  { id: 1, number: 'QT-78901#', date: '2026-04-22', value: 320000, responsible: 'מרינה זיקביץ', reason: null, response: null },
  { id: 2, number: 'QT-78650#', date: '2026-04-15', value: 95000,  responsible: 'מרינה זיקביץ', reason: null, response: null },
  { id: 3, number: 'QT-78420#', date: '2026-04-08', value: 215000, responsible: 'מרינה זיקביץ', reason: null, response: null },
])
</script>

<style scoped>
.quotes-card {
  direction: rtl;
  border-right: 4px solid rgb(var(--v-theme-warning));
  overflow: hidden;
}

.date-input {
  border: 1px solid rgb(var(--v-theme-input-border));
  border-radius: 4px;
  padding: 3px 6px;
  font-size: 12px;
  direction: ltr;
}

.col-reason {
  min-width: 160px;
}

.col-response {
  min-width: 150px;
}

.text-12 {
  font-size: 12px;
}
</style>
