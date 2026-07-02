import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

export default createVuetify({
  components,
  directives,
  icons: { defaultSet: 'mdi' },
  locale: {
    locale: 'he',
    rtl: { he: true },
  },
  theme: {
    defaultTheme: 'scopeLight',
    themes: {
      scopeLight: {
        dark: false,
        colors: {
          primary: '#7C3AED',      // purple — buttons, avatars
          secondary: '#1B2338',    // dark navy — sidebar background
          accent: '#06B6D4',       // teal — tab underline, leads accordion border
          warning: '#F59E0B',      // amber — orange banner, quotes accordion border
          error: '#DC2626',        // red — alert chips
          success: '#22C55E',      // green — טיפול status
          info: '#3B82F6',         // blue — agreements chip
          surface: '#FFFFFF',
          background: '#F5F7FA',

          'kpi-sales-bg': '#FFF0F0',
          'kpi-potential-bg': '#F3EEFF',

          'leads-row-bg': '#F0FFFE',
          'leads-row-border': '#CFFAFE',
          'leads-amount': '#0891B2',

          'opportunity-warn-bg': '#FFF8F0',
          'opportunity-warn-border': '#FED7AA',
          'opportunity-success-bg': '#F0FFF4',
          'opportunity-success-border': '#BBF7D0',

          'table-header': '#FAFAFA',
          'input-border': '#E0E0E0',
          'muted-text': '#6B7280',
          'donut-ring-bg': '#F3F4F6',
          'interaction-date': '#8899BB',
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'lg', elevation: 1 },
    VSheet: { rounded: 'lg' },
    VBtn: { rounded: 'lg' },
    VChip: { rounded: 'lg' },
    VExpansionPanels: { elevation: 1 },
  },
})
