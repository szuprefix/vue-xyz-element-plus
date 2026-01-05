<template>
  <el-date-picker
      v-model="timeValue"
      type="datetimerange"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      :default-time="defaultTime"
  />
</template>

<script setup>
import {ref, watch, defineOptions} from 'vue';

defineOptions({
  name: 'ByDatePicker'
})
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  defaultTime: {
    type: Array,
    default: () => [new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]
  }
});

const emit = defineEmits(['update:modelValue']);

const timeValue = ref(props.modelValue);

// 监听props变化，同步更新内部值
watch(() => props.modelValue, (newVal) => {
  timeValue.value = newVal;
});

// 监听内部值变化，触发更新
watch(timeValue, (newVal) => {
  emit('update:modelValue', newVal);
});
</script>

<style scoped>
/* 组件样式 */
</style>
