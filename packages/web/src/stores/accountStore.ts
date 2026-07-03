import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import type { OpenLead, Visit, QuoteFollowUpRow, Contact, AddContactRequest } from '@customer-screen/shared-types'

export const useAccountStore = defineStore('account', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const accountId = ref<string | null>(null)

  const leads = ref<OpenLead[]>([])
  const leadsLoading = ref(false)
  const leadsError = ref<string | null>(null)

  const visits = ref<Visit[]>([])
  const visitsLoading = ref(false)
  const visitsError = ref<string | null>(null)

  const quotes = ref<QuoteFollowUpRow[]>([])

  const contacts = ref<Contact[]>([])
  const contactsLoading = ref(false)
  const contactsError = ref<string | null>(null)

  // ── Actions ────────────────────────────────────────────────────────────────
  async function fetchLeads(id: string) {
    leadsLoading.value = true
    leadsError.value = null
    try {
      const { data } = await axios.get(`/api/leads/${id}`)
      leads.value = data
    } catch (e: any) {
      leadsError.value = e.message
    } finally {
      leadsLoading.value = false
    }
  }

  async function fetchVisits(id: string) {
    visitsLoading.value = true
    visitsError.value = null
    try {
      const { data } = await axios.get(`/api/visits/${id}`)
      visits.value = data
    } catch (e: any) {
      visitsError.value = e.message
    } finally {
      visitsLoading.value = false
    }
  }

  async function fetchContacts(id: string) {
    contactsLoading.value = true
    contactsError.value = null
    try {
      const { data } = await axios.get(`/api/contacts/${id}`)
      contacts.value = data
    } catch (e: any) {
      contactsError.value = e.message
    } finally {
      contactsLoading.value = false
    }
  }

  async function createContactRequest(payload: AddContactRequest) {
    await axios.post('/api/contacts/request', payload)
  }

  async function loadAll(id: string) {
    accountId.value = id
    await Promise.all([fetchLeads(id), fetchVisits(id)])
  }

  return {
    accountId,
    leads, leadsLoading, leadsError,
    visits, visitsLoading, visitsError,
    quotes,
    contacts, contactsLoading, contactsError,
    loadAll, fetchContacts, createContactRequest,
  }
})
