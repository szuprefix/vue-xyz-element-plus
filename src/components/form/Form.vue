<template>
  <el-form
      ref="formRef"
      v-bind="{ ...$attrs, ...props }"
      :model="formValue"
      v-if="props.value"
      v-loading="loading"
      :element-loading-text="loading"
      :label-width="
      $attrs.labelWidth ||
      ($attrs.noLabel && '0px') ||
      (!$attrs.inline && '160px')
    "
  >
    <slot name="header"></slot>

    <el-alert
        v-if="errors.non_field_errors"
        :title="errors.non_field_errors"
        type="error"
        :closable="false"
    />

    <el-row>
      <template v-for="f in formItems" :key="f.name">
        <template v-if="!f.hidden">
          <el-col
              v-if="!$attrs.inline && !$attrs.oneColumn && f.widget !== 'hidden'"
              v-bind="f.span"
          >
            <Item
                :field="f"
                v-model="formValue"
                v-bind="$attrs.itemOptions"
                :error="errors[f.name]"
            />
          </el-col>
          <Item
              v-else
              :field="f"
              v-model="formValue"
              v-bind="$attrs.itemOptions"
              :error="errors[f.name]"
          />
        </template>
      </template>

      <!-- Submit Actions -->
      <template v-if="props.submitName && props.submitName.length > 0">
        <el-col
            v-if="!$attrs.inline"
            :xs="$attrs.inline ? 12 : 24"
            :sm="$attrs.inline ? 8 : 24"
            :md="$attrs.inline ? 6 : 24"
            :lg="$attrs.inline ? 4 : 24"
            :xl="$attrs.inline ? 3 : 24"
        >
          <el-form-item>
            <Actions :items="_actions" />
          </el-form-item>
        </el-col>
        <el-form-item v-else>
          <Actions :items="_actions" />
        </el-form-item>
      </template>

      <slot name="footer"></slot>
    </el-row>
  </el-form>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import Item from './Item.vue'
import Form from './Form'
import Actions from '../layout/Actions.vue'

// ========== Props & Emits ==========
const props = defineProps({
  ...Form.defaultProps,
  submit: Function,
  successInfo: String,
  value: [Object, null],
  items: Array,
  submitName: String,
  url: String,
  method: String,
  actions: Array,
})

const emit = defineEmits([
  'beforesubmit',
  'form-posted',
])

// ========== State ==========
const loading = ref(false)
const errors = ref({})
const formValue = ref({})
const formItems = ref([])

// ========== Refs ==========
const formRef = ref(null)

// ========== Computed ==========
const _actions = computed(() => {
  return (
      props.actions || [
        {
          name: 'submit',
          label: props.submitName,
          do: onSubmit,
          type: 'primary',
          size: props.$attrs?.size,
        },
      ]
  )
})

const rules = computed(() => {
  return Form.getItemRules(formItems.value)
})

// ========== Watchers ==========
watch(
    () => props.value,
    (val) => {
      if (val) {
        formValue.value = { ...val }
      }
    },
    { immediate: true }
)

watch(
    () => props.items,
    (val) => {
      if (val) {
        formItems.value = Form.normalizeItems(val)
      }
    },
    { immediate: true }
)

// ========== Methods ==========

function canEdit(f) {
  return !(f.widget instanceof Function)
}

function genValuesWithFunctionWidget() {
  const d = formValue.value
  formItems.value
      .filter((a) => a.widget instanceof Function)
      .forEach((a) => {
        d[a.name] = a.widget(d)
      })
}

function onPosted(data) {
  loading.value = false
  if (data === false) return
  // 全局 message 需要从 Element Plus 引入，或通过 provide/inject
  // 这里假设已全局注册 ElMessage
  window.ElMessage?.({
    message: props.successInfo || `${props.submitName}成功`,
    type: 'success',
  })
  emit('form-posted', data)
  return data
}

function onValidated(valid, notValidFields) {
  if (valid) {
    errors.value = {}
  }
}

async function doSubmit() {
  emit('beforesubmit', formValue.value)
  loading.value = `正在${props.submitName}`

  if (props.submit) {
    return await props.submit({ formValue: formValue.value, ...toRefs(props) })
  } else {
    const action = props.method === 'post' ? window.axios.post : window.axios.put
    const res = await action(props.url, formValue.value)
    return res.data
  }
}

async function onSubmit() {
  genValuesWithFunctionWidget()

  try {
    // 确保表单实例已挂载
    await nextTick()
    const valid = await formRef.value?.validate()
    onValidated(valid, null)

    const data = await doSubmit()
    onPosted(data)
  } catch (e) {
    loading.value = false
    if (e === false) {
      window.ElMessage?.({
        message: '表单检验未通过，请按提示修改',
        type: 'error',
      })
    } else {
      const error = onServerResponseError(e)
      if (error.code === 400) {
        errors.value = Form.joinErrors(error.msg)
      } else {
        // 可选：显示其他错误
        console.error('提交失败:', e)
      }
    }
  }
}

// 模拟 ServerResponse mixin 中的方法
function onServerResponseError(e) {
  // 根据你的实际 ServerResponse mixin 实现调整
  // 示例：
  if (e.response) {
    return {
      code: e.response.status,
      msg: e.response.data,
    }
  }
  return {
    code: 500,
    msg: '未知错误',
  }
}
</script>
