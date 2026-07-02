import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import vuetify from '@/plugins/vuetify'
import i18n from '@/plugins/i18n'

createApp(App)
  .use(vuetify)
  .use(i18n)
  .use(createPinia())
  .mount('#app')
