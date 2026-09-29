// play/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import Actions from '../components/layout/Actions.vue'

const app = createApp(App)
app.use(Actions)
app.mount('#app')
