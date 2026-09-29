<template>
  <el-button-group v-if="showActions.length > 0">
    <template v-for="a in showActions" :key="a.name">
      <el-button
          v-bind="a"
          :size="a.size || size"
          @click="handleCommand(a)"
          v-if="!a.show || a.show(contextValue)"
          :loading="loadingMap[a.name]"
      >
        <i :class="getIconClass(a.icon)" v-if="a.icon"></i>
        {{ a.label }}
      </el-button>
    </template>

    <el-dropdown
        v-if="dropdownActions.length > 0"
        @command="handleCommand"
        :size="size"
        :trigger="trigger"
    >
      <span>
        <i class="el-icon-arrow-down el-icon--right" style="margin: 0 0.5rem;"></i>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
              v-for="a in dropdownActions"
              :key="a.name"
              :command="a"
              v-bind="a"
              :icon="getIconClass(a.icon)"
              v-if="!a.show || a.show(contextValue)"
          >
            {{ a.label || a.title }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </el-button-group>
</template>

<script setup>
import {ref, computed, watch, onMounted, defineOptions} from 'vue'
import { ElMessageBox } from 'element-plus'
import {arrayNormalize} from '@xyzsaas/utils'
defineOptions({
  name: 'Actions'
})
// ====== Props ======
const props = defineProps({
  items: Array,
  context: [Object, Function],
  trigger: { type: String, default: 'hover' },
  map: {
    type: Object,
    default: () => ({})
  },
  permissionFunction: Function,
  size: { type: String, default: 'small' }
})

// ====== Emits (如需 emit 事件) ======
// const emit = defineEmits(['...'])

// ====== State ======
const actionItems = ref([])
const loadingMap = ref({})
const dialog = ref(undefined)

// ====== Computed ======
const contextValue = computed(() => {
  return typeof props.context === 'function' ? props.context() : props.context
})

const showActions = computed(() => {
  return actionItems.value.filter((a) => !(a instanceof Array))
})

const dropdownActions = computed(() => {
  return actionItems.value
      .filter((a) => a instanceof Array)
      .reduce((acc, cur) => acc.concat(cur), [])
      .filter((a) => !a.show || a.show(contextValue.value))
})

// ====== Methods ======
function setLoading(name, b) {
  loadingMap.value = { ...loadingMap.value, [name]: b }
}

function getConfirm(action) {
  if (typeof action.confirm === 'function') {
    return action.confirm
  } else if (action.confirm) {
    return () =>
        ElMessageBox.confirm(
            action.notice || `确定要执行"${action.label || action.title}"操作吗?`,
            '提示',
            { type: action.type || 'warning' }
        )
  } else {
    return () => Promise.resolve()
  }
}

function handleCommand(action) {
  const confirmFunc = getConfirm(action)
  const ctx = contextValue.value

  confirmFunc(action)
      .then(() => {
        let result
        setLoading(action.name, true)

        if (typeof action.do === 'function') {
          result = action.do(ctx)
        } else {
          // 假设 bus 是挂载在 window 或通过 provide/inject 注入
          // 如果你使用 Pinia 或其他状态管理，建议重构此逻辑
          result = window.$bus?.$emit?.('opendrawer', {
            component: action.do,
            context: { ...action.drawer, ...ctx }
          })
        }

        if (result instanceof Promise) {
          result.finally(() => {
            setLoading(action.name, false)
          })
        } else {
          setLoading(action.name, false)
        }
      })
      .catch((err) => {
        // 替代 mixin 中的 onServerResponseError
        console.error('操作失败:', err)
        // 可在此处调用自定义错误处理函数
      })
}

function normalizeItem(a) {
  if (Array.isArray(a)) {
    return arrayNormalize(a, props.map, normalizeItem)
  }
  if (!a.show && props.permissionFunction && a.permission) {
    a.show = () => props.permissionFunction(a.permission)
  }
  return a
}

function normalizeItems() {
  actionItems.value = arrayNormalize(props.items, props.map, normalizeItem)
}

function getIconClass(icon) {
  if (!icon) return undefined
  return icon.includes(' ') ? icon : `fa fa-${icon}`
}

// ====== Lifecycle & Watchers ======
onMounted(() => {
  normalizeItems()
})

watch(
    () => props.items,
    () => {
      normalizeItems()
    },
    { deep: true }
)
</script>
