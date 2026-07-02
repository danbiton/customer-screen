import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export const useAccountStore = defineStore('account', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const accountId = ref<string | null>(null)

  const leads = ref<any[]>([])
  const leadsLoading = ref(false)
  const leadsError = ref<string | null>(null)

  const visits = ref<any[]>([])
  const visitsLoading = ref(false)
  const visitsError = ref<string | null>(null)

  const quotes = ref<any[]>([])

  // ── Actions ────────────────────────────────────────────────────────────────
  async function fetchLeads(id: string) {
    leadsLoading.value = true
    leadsError.value = null
    try {
      const { data } = await axios.get(`/api/leads/${id}`)
      console.log("leads: ", data)
      console.log("leadsv: ", data.value)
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

  async function loadAll(id: string) {
    accountId.value = id
    await Promise.all([fetchLeads(id), fetchVisits(id)])
  }

  return {
    accountId,
    leads, leadsLoading, leadsError,
    visits, visitsLoading, visitsError,
    quotes,
    loadAll,
  }
})
