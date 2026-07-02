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
        },
      },
    },
  },
  defaults: {
    VCard: { rounded: 'lg', elevation: 1 },
    VBtn: { rounded: 'lg' },
    VChip: { rounded: 'lg' },
    VExpansionPanels: { elevation: 1 },
  },
})
