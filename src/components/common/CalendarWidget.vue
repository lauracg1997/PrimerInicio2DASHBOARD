<script setup lang="ts">
import { ref } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
</script>

<template>
  <div class="p-4 bg-white rounded-xl border border-slate-100">
    <div class="flex items-center justify-between mb-4">
      <h4 class="font-bold text-slate-800">Marzo 2026</h4>
      <div class="flex gap-1">
        <button class="p-1 hover:bg-slate-50 rounded text-slate-400"><ChevronLeft :size="16" /></button>
        <button class="p-1 hover:bg-slate-50 rounded text-slate-400"><ChevronRight :size="16" /></button>
      </div>
    </div>
    <div class="grid grid-cols-7 gap-1 mb-2">
      <div v-for="day in days" :key="day" class="text-[10px] font-bold text-slate-400 text-center uppercase">
        {{ day }}
      </div>
    </div>
    <div class="grid grid-cols-7 gap-1">
      <div v-for="i in 31" :key="i" 
        class="aspect-square flex items-center justify-center text-xs rounded-lg cursor-pointer transition-colors"
        :class="i === 24 ? 'bg-indigo-600 text-white font-bold' : 'text-slate-600 hover:bg-slate-50'"
      >
        {{ i }}
      </div>
    </div>
  </div>
</template>
