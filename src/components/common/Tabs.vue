<script setup lang="ts">
defineProps<{
  tabs: string[];
  activeTab: string;
}>();
defineEmits(['update:activeTab']);
</script>

<template>
  <div class="flex border-b border-slate-200">
    <button 
      v-for="tab in tabs" 
      :key="tab"
      @click="$emit('update:activeTab', tab)"
      class="px-6 py-3 text-sm font-medium transition-colors relative"
      :class="activeTab === tab ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'"
    >
      {{ tab }}
      <div v-if="activeTab === tab" class="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600"></div>
    </button>
  </div>
</template>
