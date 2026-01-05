import ByDatePicker from './components/ByDatePicker/index.vue'
import { App } from 'vue'

const components = [
    ByDatePicker
]

const install = (app: App) => {
    components.forEach(component => {
        app.component(component.name, component)
    })
}

export {
    ByDatePicker,
    install
}
