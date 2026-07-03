<template>
  <v-dialog v-model="model" max-width="460" persistent>
    <v-card class="add-contact-dialog" rounded="lg">

      <div class="d-flex align-center justify-space-between pa-3 pb-2">
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
        <span class="text-subtitle-1 font-weight-bold">{{ t('addContact.title') }}</span>
      </div>

      <v-divider />

      <div class="pa-3 pt-2">
        <v-alert type="info" variant="tonal" density="compact" class="mb-2 text-caption" :text="t('addContact.infoNote')" />

        <v-form ref="formRef" @submit.prevent="submit">
          <div class="d-flex flex-column ga-1">

            <div>
              <div class="text-caption mb-1">{{ t('addContact.fullName') }} <span class="text-error">*</span></div>
              <v-text-field
                v-model="form.formattedName"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :rules="[v => !!v || t('addContact.required')]"
              />
            </div>

            <div>
              <div class="text-caption mb-1">{{ t('addContact.role') }}</div>
              <v-text-field v-model="form.functionalTitleDescription" variant="outlined" density="compact" hide-details />
            </div>

            <div>
              <div class="text-caption mb-1">{{ t('addContact.phone') }}</div>
              <v-text-field v-model="form.phone" variant="outlined" density="compact" hide-details />
            </div>

            <div>
              <div class="text-caption mb-1">{{ t('addContact.mobile') }}</div>
              <v-text-field v-model="form.mobileFormattedNumber" variant="outlined" density="compact" hide-details />
            </div>

            <div>
              <div class="text-caption mb-1">{{ t('addContact.email') }}</div>
              <v-text-field v-model="form.email" variant="outlined" density="compact" hide-details type="email" />
            </div>

          </div>

          <div class="d-flex align-center ga-3 mt-2">
            <v-btn type="submit" color="primary" :loading="loading">{{ t('addContact.submit') }}</v-btn>
            <v-btn variant="text" @click="close">{{ t('addContact.cancel') }}</v-btn>
          </div>
        </v-form>
      </div>

    </v-card>
  </v-dialog>
</template>

<script setup lang="js">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAccountStore } from '@/stores/accountStore'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])

const { t } = useI18n()
const store = useAccountStore()

const model = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  formattedName: '',
  functionalTitleDescription: '',
  phone: '',
  mobileFormattedNumber: '',
  email: '',
})

function resetForm() {
  form.formattedName = ''
  form.functionalTitleDescription = ''
  form.phone = ''
  form.mobileFormattedNumber = ''
  form.email = ''
}

function close() {
  resetForm()
  model.value = false
}

async function submit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  const id = new URLSearchParams(window.location.search).get('id')
  if (!id) return

  loading.value = true
  try {
    await store.createContactRequest({
      accountId: id,
      formattedName: form.formattedName,
      functionalTitleDescription: form.functionalTitleDescription || undefined,
      phone: form.phone || undefined,
      mobileFormattedNumber: form.mobileFormattedNumber || undefined,
      email: form.email || undefined,
    })
    close()
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.add-contact-dialog {
  direction: rtl;
}
</style>
