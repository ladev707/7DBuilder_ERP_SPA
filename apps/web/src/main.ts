import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { configureApi } from '@7dbuilder/api'

import App from './App.vue'
import router from './router'

if (import.meta.env.VITE_API_BASE_URL) configureApi({ baseUrl: import.meta.env.VITE_API_BASE_URL })

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
