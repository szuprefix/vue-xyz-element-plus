import ByDatePicker from './components/ByDatePicker/index.vue'
import Form from './components/form/Form.vue'
import { App } from 'vue'

const components = [
    ByDatePicker,
    Form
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
