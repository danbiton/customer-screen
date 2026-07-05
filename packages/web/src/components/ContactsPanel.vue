<template>
  <v-card class="contacts-panel pa-4">

    <div class="d-flex align-center justify-space-between mb-3">
      <div class="d-flex align-center ga-2">
        <span class="text-subtitle-1 font-weight-bold">{{ t('tabs.contacts') }}</span>
        <v-icon color="primary" size="22">mdi-account-group-outline</v-icon>
      </div>
      <v-btn color="secondary" prepend-icon="mdi-plus" size="small" @click="addContactOpen = true">
        {{ t('contactsTable.addContact') }}
      </v-btn>
    </div>

    <v-text-field
      v-model="search"
      :placeholder="t('contactsTable.search')"
      variant="outlined"
      density="compact"
      hide-details
      prepend-inner-icon="mdi-magnify"
      class="mb-3"
    />

    <div class="table-wrapper">
    <v-table density="compact">
      <thead>
        <tr class="bg-table-header">
          <th class="text-right text-caption font-weight-bold">{{ t('contactsTable.name') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('contactsTable.role') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('contactsTable.phone') }}</th>
          <th class="text-right text-caption font-weight-bold">{{ t('contactsTable.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="contactsLoading">
          <td colspan="4" class="text-center text-caption text-medium-emphasis pa-4">
            {{ t('common.loading') }}
          </td>
        </tr>
        <tr v-for="contact in filteredContacts" v-else :key="contact.id">
          <td>
            <div class="d-flex align-center ga-2">
              <span class="text-caption font-weight-bold">{{ contact.formattedName }}</span>
              <v-chip v-if="contact.isContactPersonFor?.[0]" color="secondary" size="x-small" class="font-weight-bold">
                {{ t('contactsTable.primary') }}
              </v-chip>
            </div>
          </td>
          <td class="text-caption text-medium-emphasis">{{ contact.isContactPersonFor?.[0]?.functionalTitleDescription }}</td>
          <td class="text-caption text-right"><span class="contact-phone">{{ contact.mobileFormattedNumber }}</span></td>
          <td>
            <div class="d-flex align-center ga-3">
              <v-btn size="x-small" variant="tonal" icon="mdi-pencil-outline" density="compact" />
              <v-btn size="x-small" variant="tonal" color="info" icon="mdi-email-outline" density="compact" />
              <v-btn size="x-small" variant="tonal" color="success" icon="mdi-whatsapp" density="compact" />
              <v-btn size="x-small" variant="tonal" color="primary" icon="mdi-phone" density="compact" />
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
    </div>

  </v-card>

  <add-contact-dialog v-model="addContactOpen" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useAccountStore } from '@/stores/accountStore'
import AddContactDialog from '@/components/AddContactDialog.vue'

const { t } = useI18n()
const { contacts, contactsLoading } = storeToRefs(useAccountStore())

const search = ref('')
const addContactOpen = ref(false)

const filteredContacts = computed(() =>
  contacts.value.filter(c =>
    c.formattedName.includes(search.value) ||
    (c.isContactPersonFor?.[0]?.functionalTitleDescription ?? '').includes(search.value)
  )
)
</script>

<style scoped>
.contacts-panel {
  direction: rtl;
}

.table-wrapper {
  max-height: 200px;
  overflow-y: auto;
}

.contact-phone {
  direction: ltr;
  unicode-bidi: isolate;
  font-size: 12px;
  display: inline-block;
}
</style>
