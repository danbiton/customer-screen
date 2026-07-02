<template>
  <v-card class="visits-card">

    <div class="d-flex align-center pa-3 ga-2">
      <v-icon color="primary" size="20">mdi-map-marker-outline</v-icon>
      <span class="text-subtitle-2 font-weight-bold">{{ t('accordions.fieldVisits') }}</span>
    </div>

    <v-divider />

    <v-table density="compact">
      <thead>
        <tr class="bg-table-header">
          <th class="text-right text-caption font-weight-bold col-visit">{{ t('visitsTable.visit') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('visitsTable.salesNotes') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('visitsTable.status') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('visitsTable.date') }}</th>
          <th class="text-right text-caption font-weight-bold col-salesperson">{{ t('visitsTable.salesPerson') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('visitsTable.fieldRep') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="visit in visits" :key="visit.id">
          <td>
            <span class="text-primary text-caption font-weight-medium cursor-pointer">{{ visit.title }}</span>
          </td>
          <td class="col-notes">
            <p class="text-caption text-medium-emphasis ma-0 notes-text">{{ visit.notes }}</p>
          </td>
          <td>
            <v-chip
              size="x-small"
              :color="visit.status === 'open' ? 'warning' : 'success'"
              variant="tonal"
            >
              {{ visit.status === 'open' ? t('status.open') : t('status.closed') }}
            </v-chip>
          </td>
          <td>
            <input
              type="date"
              :value="visit.date"
              class="date-input"
            />
          </td>
          <td>
            <v-select
              v-model="visit.salesPerson"
              :items="salesPersonOptions"
              density="compact"
              variant="outlined"
              hide-details
              :menu-props="{ location: 'bottom' }"
              class="text-12"
              @mousedown.capture="ensureSpaceBelow"
            />
          </td>
          <td class="text-12 text-no-wrap">{{ visit.fieldRep }}</td>
        </tr>
      </tbody>
    </v-table>

  </v-card>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const salesPersonOptions = ['מרינה זיקביץ', 'דני כהן', 'שירה לוי']

function ensureSpaceBelow(event: MouseEvent) {
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  if (spaceBelow < 160) {
    const scrollEl = el.closest('.overflow-y-auto') as HTMLElement | null
    if (scrollEl) scrollEl.scrollTop += (160 - spaceBelow + 10)
  }
}

const visits = reactive([

  {
    id: 1,
    title: 'סיכום ביקור אצל לקוח – אלתא מערכות, חיפה',
    notes: 'בעקבות הביקור – בבקשה לטיפולך מהיר: יש לשלוח הצעת מחיר ל-7075 תוך השבוע, ולעבור על האפשרות של Inconel 718 (יש להם פרויקט שצריך החל מיוני). הלקוח מצפה למענה מהיר, יש לחץ זמנים מצידם.',
    status: 'open',
    date: '2026-04-22',
    salesPerson: 'מרינה זיקביץ',
    fieldRep: 'קובי מורדכי',
  },
  {
    id: 2,
    title: 'סיכום פגישה – משרדי אלתא, תל אביב',
    notes: 'צריך להציג את הצעת ההסכם להנהלה ולקבל אישור. רצוי לכלול בהסכם clause של בלעדיות לקטגוריות מסוימות. פגישת המשך מתוכננת ל-29-04-2026.',
    status: 'open',
    date: '2026-04-15',
    salesPerson: 'מרינה זיקביץ',
    fieldRep: 'קובי מורדכי',
  },
  {
    id: 3,
    title: 'סיכום ביקור תיאום – אלתא חיפה',
    notes: 'אין משימה לטיפול. הביקור הסתיים בהצלחה. ניתן לסגור את הפעילות.',
    status: 'closed',
    date: '2026-03-20',
    salesPerson: 'מרינה זיקביץ',
    fieldRep: 'קובי מורדכי',
  },
])
</script>

<style scoped>
.visits-card {
  direction: rtl;
}

.col-visit {
  min-width: 180px;
}

.col-salesperson {
  min-width: 150px;
}

.col-notes {
  max-width: 300px;
}

.notes-text {
  line-height: 1.4;
}

.date-input {
  border: 1px solid rgb(var(--v-theme-input-border));
  border-radius: 4px;
  padding: 3px 6px;
  font-size: 12px;
  direction: ltr;
}

.text-12 {
  font-size: 12px;
}
</style>
