import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import type { OpenLead, Visit, QuoteFollowUpRow, Contact, Employee, AddContactRequest, PhoneCallRequest, ReminderTaskRequest } from '@customer-screen/shared-types'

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

  const employees = ref<Employee[]>([])
  const employeesLoading = ref(false)
  const employeesError = ref<string | null>(null)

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

  async function fetchEmployees() {
    employeesLoading.value = true
    employeesError.value = null
    try {
      const { data } = await axios.get('/api/employees')
      employees.value = data
    } catch (e: any) {
      employeesError.value = e.message
    } finally {
      employeesLoading.value = false
    }
  }

  async function submitPhoneCall(payload: PhoneCallRequest) {
    await axios.post('/api/activity/phone-call', payload)
  }

  async function submitReminderTask(payload: ReminderTaskRequest) {
    await axios.post('/api/activity/reminder-task', payload)
  }

  async function createContactRequest(payload: AddContactRequest) {
    await axios.post('/api/contacts/request', payload)
  }

  async function loadAll(id: string) {
    accountId.value = id
    await Promise.all([fetchLeads(id), fetchVisits(id), fetchContacts(id), fetchEmployees()])
  }

  return {
    accountId,
    leads, leadsLoading, leadsError,
    visits, visitsLoading, visitsError,
    quotes,
    contacts, contactsLoading, contactsError,
    employees, employeesLoading, employeesError,
    loadAll, fetchContacts, fetchEmployees, createContactRequest, submitPhoneCall, submitReminderTask,
  }
})
