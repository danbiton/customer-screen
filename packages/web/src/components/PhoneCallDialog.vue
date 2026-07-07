<template>
  <v-dialog v-model="model" max-width="560" max-height="80vh" persistent scrollable>
    <v-card class="phone-call-dialog" rounded="lg">
      <div class="d-flex align-center justify-space-between pa-2 pb-1">
        <span class="text-body-1 font-weight-bold">{{ t('phoneCallDialog.title') }}</span>
        <v-btn icon="mdi-close" variant="text" size="x-small" @click="close" />
      </div>

      <v-divider />

      <v-card-text class="pa-2 pt-1">
        <div class="d-flex ga-1 mb-1">
          <v-btn
            :variant="form.direction === 'in' ? 'tonal' : 'outlined'"
            :color="form.direction === 'in' ? 'success' : undefined"
            class="flex-1-1"
            size="small"
            prepend-icon="mdi-phone-incoming"
            @click="form.direction = 'in'"
            >{{ t('phoneCallDialog.inbound') }}</v-btn
          >
          <v-btn
            :variant="form.direction === 'out' ? 'tonal' : 'outlined'"
            :color="form.direction === 'out' ? 'success' : undefined"
            class="flex-1-1"
            size="small"
            prepend-icon="mdi-phone-outgoing"
            @click="form.direction = 'out'"
            >{{ t('phoneCallDialog.outbound') }}</v-btn
          >
        </div>

        <v-form ref="formRef" @submit.prevent="submit">
          <div class="d-flex flex-column ga-1">
            <div>
              <div class="text-caption">{{ t('phoneCallDialog.quotationNumber') }}</div>
              <v-text-field
                v-model="form.quotationNumber"
                variant="outlined"
                density="compact"
                hide-details
              />
            </div>

            <div>
              <div class="text-caption">{{ t('phoneCallDialog.withWho') }}</div>
              <v-autocomplete
                v-model="form.contactId"
                :items="contactItems"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                :placeholder="t('phoneCallDialog.searchContact')"
              />
            </div>

            <div>
              <div class="text-caption">
                {{ t('phoneCallDialog.subject') }} <span class="text-error">*</span>
              </div>
              <v-text-field
                v-model="form.subject"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :rules="[(v) => !!v || t('addContact.required')]"
              />
            </div>

            <div>
              <div class="text-caption">{{ t('phoneCallDialog.primaryNote') }}</div>
              <v-textarea
                v-model="form.primaryNote"
                variant="outlined"
                density="compact"
                hide-details
                rows="1"
                auto-grow
                :placeholder="t('phoneCallDialog.primaryNotePlaceholder')"
              />
            </div>

            <div>
              <div class="d-flex align-center ga-1 text-caption">
                <v-icon size="14" color="success">mdi-trending-up</v-icon>
                <span>{{ t('phoneCallDialog.upsaleNote') }}</span>
              </div>
              <v-textarea
                v-model="form.upsaleNote"
                variant="outlined"
                density="compact"
                hide-details
                rows="1"
                auto-grow
                :placeholder="t('phoneCallDialog.upsaleNotePlaceholder')"
                class="upsale-textarea"
              />
            </div>

            <div>
              <div class="text-caption">{{ t('phoneCallDialog.freeText') }}</div>
              <v-textarea
                v-model="form.notes"
                variant="outlined"
                density="compact"
                hide-details
                rows="1"
                auto-grow
                :placeholder="t('phoneCallDialog.freeTextPlaceholder')"
              />
            </div>

            <div class="emphasis-section pa-2 rounded-lg">
              <div class="d-flex ga-2">
                <div class="flex-1-1">
                  <div class="d-flex align-center ga-1 text-caption font-weight-bold mb-1">
                    <v-icon size="14">mdi-star-shooting-outline</v-icon>
                    <span>{{ t('phoneCallDialog.specialEmphasis') }}</span>
                  </div>
                  <v-autocomplete
                    v-model="selectedSubjectKeys"
                    :items="subjectItems"
                    item-title="label"
                    item-value="key"
                    variant="outlined"
                    density="compact"
                    hide-details
                    multiple
                    :placeholder="t('phoneCallDialog.searchEmphasis')"
                    clearable
                    :menu-props="{ location: 'bottom', maxHeight: 150, contentClass: 'rtl-scroll-menu' }"
                  />
                </div>
                <div class="flex-1-1">
                  <div class="d-flex align-center ga-1 text-caption font-weight-bold mb-1">
                    <v-icon size="14">mdi-account-arrow-right-outline</v-icon>
                    <span>{{ t('phoneCallDialog.transferTo') }}</span>
                  </div>
                  <v-autocomplete
                    v-model="form.transferToEmployeeId"
                    :items="employeeItems"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="compact"
                    hide-details
                    clearable
                    :placeholder="t('phoneCallDialog.searchEmployee')"
                    :menu-props="{ location: 'bottom', maxHeight: 150, contentClass: 'rtl-scroll-menu' }"
                  />
                </div>
              </div>
            </div>

            <div class="task-section pa-2 rounded-lg">
              <div class="d-flex align-center justify-space-between">
                <div class="d-flex align-center ga-1 flex-wrap">
                  <v-icon size="16">mdi-checkbox-marked-outline</v-icon>
                  <span class="text-body-2 font-weight-bold">{{ t('phoneCallDialog.tasks') }}</span>
                  <span class="text-caption text-medium-emphasis"
                    >— {{ t('phoneCallDialog.tasksOptional') }}</span
                  >
                </div>
                <v-checkbox v-model="hasTask" hide-details density="compact" />
              </div>

              <div v-if="hasTask" class="mt-2 d-flex flex-column ga-1">
                <div v-for="(task, i) in tasks" :key="i" class="d-flex ga-1 align-center">
                  <v-text-field
                    v-model="task.description"
                    variant="outlined"
                    density="compact"
                    hide-details
                    :placeholder="t('phoneCallDialog.taskDescription')"
                    class="flex-1-1"
                  />
                  <v-autocomplete
                    v-model="task.employeeId"
                    :items="employeeItems"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    density="compact"
                    hide-details
                    clearable
                    class="flex-1-1"
                    :menu-props="{ location: 'bottom', maxHeight: 150, contentClass: 'rtl-scroll-menu' }"
                  />
                  <v-menu v-model="task.menuOpen" :close-on-content-click="false" location="bottom">
                    <template #activator="{ props: menuProps }">
                      <v-text-field
                        v-bind="menuProps"
                        :model-value="formatDisplayDate(task.dueDateTime)"
                        variant="outlined"
                        density="compact"
                        hide-details
                        readonly
                        prepend-inner-icon="mdi-calendar"
                        class="task-date"
                      />
                    </template>
                    <v-date-picker
                      class="compact-picker"
                      :model-value="parseDateValue(task.dueDateTime)"
                      color="primary"
                      show-adjacent-months
                      @update:model-value="(val) => selectDate(task, val)"
                    />
                  </v-menu>
                  <v-btn
                    v-if="i === tasks.length - 1"
                    icon="mdi-plus"
                    color="primary"
                    size="small"
                    rounded="xl"
                    @click="addTask"
                  />
                  <v-btn
                    v-else
                    icon="mdi-minus"
                    variant="text"
                    color="error"
                    size="small"
                    rounded="xl"
                    @click="removeTask(i)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex align-center justify-end ga-3 mt-2">
            <v-btn variant="text" @click="close">{{ t('phoneCallDialog.cancel') }}</v-btn>
            <v-btn type="submit" color="primary" :loading="loading">{{
              t('phoneCallDialog.submit')
            }}</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="js">
import { ref, reactive, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useAccountStore } from '@/stores/accountStore';
import { PHONE_CALL_SUBJECTS } from '@/constants/phoneCallSubjects';

const props = defineProps({ modelValue: Boolean });
const emit = defineEmits(['update:modelValue']);

const { t } = useI18n();
const store = useAccountStore();
const { contacts, employees } = storeToRefs(store);

const model = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const formRef = ref(null);
const loading = ref(false);
const hasTask = ref(false);
const selectedSubjectKeys = ref([]);

const subjectItems = computed(() =>
  PHONE_CALL_SUBJECTS.map((s) => ({ key: s.key, label: t(`phoneCallSubjects.${s.key}`) })),
);

const form = reactive({
  direction: 'in',
  quotationNumber: '',
  contactId: '',
  subject: '',
  primaryNote: '',
  upsaleNote: '',
  notes: '',
  transferToEmployeeId: '',
});

const tasks = ref([{ dueDateTime: '', employeeId: '', description: '', menuOpen: false }]);

const employeeItems = computed(() =>
  employees.value.map((e) => ({ name: e.formattedName, id: e.id })),
);

const contactItems = computed(() =>
  contacts.value.map((c) => ({ label: c.formattedName, value: c.id })),
);

const recipients = computed(() =>
  selectedSubjectKeys.value
    .map((key) => PHONE_CALL_SUBJECTS.find((s) => s.key === key)?.email)
    .filter(Boolean),
);

function formatDisplayDate(isoString) {
  if (!isoString) return '';
  const [y, m, d] = isoString.split('-');
  return `${d}/${m}/${y}`;
}

function parseDateValue(isoString) {
  if (!isoString) return null;
  const [y, m, d] = isoString.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function selectDate(task, val) {
  if (!val) return;
  const d = val instanceof Date ? val : new Date(val);
  task.dueDateTime = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  task.menuOpen = false;
}

function addTask() {
  tasks.value.push({ dueDateTime: '', employeeId: '', description: '', menuOpen: false });
}

function removeTask(index) {
  tasks.value.splice(index, 1);
}

function resetForm() {
  form.direction = 'in';
  form.quotationNumber = '';
  form.contactId = '';
  form.subject = '';
  form.primaryNote = '';
  form.upsaleNote = '';
  form.notes = '';
  form.transferToEmployeeId = '';
  tasks.value = [{ dueDateTime: '', employeeId: '', description: '', menuOpen: false }];
  hasTask.value = false;
  selectedSubjectKeys.value = [];
}

function close() {
  resetForm();
  model.value = false;
}

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) return;

  loading.value = true;
  try {
    await store.submitPhoneCall({
      accountId: id,
      contactId: form.contactId,
      direction: form.direction,
      subject: form.subject,
      primaryNote: form.primaryNote || undefined,
      upsaleNote: form.upsaleNote || undefined,
      notes: form.notes || undefined,
      quotationNumber: form.quotationNumber || undefined,
      recipients: recipients.value.length ? recipients.value : undefined,
    });

    if (hasTask.value) {
      for (const task of tasks.value) {
        if (task.dueDateTime || task.description) {
          await store.submitReminderTask({
            accountId: id,
            contactId: form.contactId,
            dueDateTime: task.dueDateTime || undefined,
            description: task.description || undefined,
            employeeId: task.employeeId || undefined,
          });
        }
      }
    }

    close();
  } finally {
    loading.value = false;
  }
}
</script>

<style>
.compact-picker.v-date-picker {
  width: 280px;
}
.compact-picker .v-picker__header {
  padding: 3px 12px !important;
  min-height: 0 !important;
  max-height: 28px !important;
  overflow: hidden !important;
}
.compact-picker .v-date-picker-month {
  padding-top: 0 !important;
  padding-bottom: 2px !important;
}
.compact-picker .v-date-picker-month__day {
  height: 22px !important;
  width: 22px !important;
  font-size: 11px !important;
}
.compact-picker .v-date-picker-month__weekday {
  height: 18px !important;
  font-size: 10px !important;
}
.compact-picker .v-date-picker-controls {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  min-height: 28px !important;
  font-size: 11px !important;
}
</style>

<style scoped>
.phone-call-dialog {
  direction: rtl;
}

.emphasis-section {
  background: rgb(var(--v-theme-opportunity-warn-bg));
  border: 1px solid rgb(var(--v-theme-opportunity-warn-border));
}

.task-section {
  background: rgb(var(--v-theme-opportunity-warn-bg));
  border: 1px solid rgb(var(--v-theme-opportunity-warn-border));
}

.task-date {
  max-width: 130px;
}

.upsale-textarea :deep(.v-field__outline) {
  --v-field-border-color: rgb(var(--v-theme-success));
  --v-field-border-opacity: 1;
}
</style>
