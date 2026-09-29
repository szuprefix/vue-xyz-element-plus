<template>
  <el-form-item
      :prop="field.name"
      v-bind="{ ...field, ...attrs }"
      :error="error"
      :ref="field.name"
      :style="noLabel ? {} : (attrs.itemStyle || { minWidth: '350px' })"
  >
    <!-- label slot -->
    <template #label v-if="!noLabel">
      {{ field.label }}
      <el-tooltip placement="top" v-if="field.help_text">
        <template #content>
          <div v-html="field.help_text"></div>
        </template>
        <i class="fa fa-info-circle bg-info"></i>
      </el-tooltip>
    </template>
    <template #label v-else>
      <span></span>
    </template>

    <!-- default slot -->
    <widget v-model="modelValue" :field="field" />
  </el-form-item>
</template>

<script setup>
import { computed } from 'vue'
import Widget from './Widget.vue'

// Props
const props = defineProps({
  field: Object,
  value: [Object, String, Number, Boolean, Array], // 根据实际类型扩展
  options: {
    type: Object,
    default: () => ({})
  },
  error: String
})

// emit 用于 v-model
const emit = defineEmits(['update:value'])

// v-model 双向绑定
const modelValue = computed({
  get() {
    return props.value
  },
  set(val) {
    emit('update:value', val)
  }
})

// 获取 $attrs
const attrs = useAttrs()

// 计算 noLabel
const noLabel = computed(() => {
  return attrs.noLabel || props.field?.noLabel
})
</script>
