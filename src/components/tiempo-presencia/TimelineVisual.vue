<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

export interface Shift {
  id?: number;
  start: number; // 0-24
  end: number;   // 0-24
  type: 'work' | 'pause';
}

const props = defineProps<{
  shifts: readonly Shift[];
  hideLabels?: boolean;
}>();

const timelineWidth = 100; // percentage

const getStyle = (shift: Shift) => {
  const left = (shift.start / 24) * timelineWidth;
  const width = ((shift.end - shift.start) / 24) * timelineWidth;
  return {
    left: `${left}%`,
    width: `${width}%`
  };
};

const formatHour = (decimalTime: number) => {
  const h = Math.floor(decimalTime);
  const m = Math.round((decimalTime - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

// Current Time Indicator
const currentTimeDecimal = ref(0);
let timeInterval: number;

const updateCurrentTime = () => {
  const now = new Date();
  currentTimeDecimal.value = now.getHours() + (now.getMinutes() / 60);
};

onMounted(() => {
  updateCurrentTime();
  timeInterval = window.setInterval(updateCurrentTime, 60000); // Update every minute
});

onUnmounted(() => {
  clearInterval(timeInterval);
});

// Tooltip State
const hoveredShift = ref<Shift | null>(null);
const tooltipPosition = ref({ x: 0, y: 0 });

const showTooltip = (event: MouseEvent, shift: Shift) => {
  hoveredShift.value = shift;
  // Position tooltip near the mouse
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  tooltipPosition.value = {
    x: event.clientX - rect.left + 10,
    y: -40 // Above the bar
  };
};

const hideTooltip = () => {
  hoveredShift.value = null;
};
</script>

<template>
  <div class="w-full">
    <!-- Hour Labels -->
    <div v-if="!hideLabels" class="flex justify-between text-[10px] font-medium text-slate-400 px-1 mb-2 relative h-4">
      <span class="absolute left-0 -translate-x-1/2">00:00</span>
      <span class="absolute left-1/4 -translate-x-1/2">06:00</span>
      <span class="absolute left-2/4 -translate-x-1/2">12:00</span>
      <span class="absolute left-3/4 -translate-x-1/2">18:00</span>
      <span class="absolute right-0 translate-x-1/2">24:00</span>
      
      <!-- Current Time Indicator -->
      <div
        class="absolute -top-1 -translate-x-1/2 flex flex-col items-center z-30 pointer-events-none"
        :style="{ left: `${(currentTimeDecimal / 24) * 100}%` }"
      >
        <span class="bg-indigo-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded shadow-sm">
          {{ formatHour(currentTimeDecimal) }}
        </span>
        <div class="w-px h-10 bg-indigo-500/50 mt-0.5"></div>
      </div>
    </div>
    
    <!-- Current Time Indicator (No Labels Mode) -->
    <div v-else class="relative h-0 w-full">
      <div
        class="absolute -top-6 -translate-x-1/2 flex flex-col items-center z-30 pointer-events-none"
        :style="{ left: `${(currentTimeDecimal / 24) * 100}%` }"
      >
        <span class="bg-indigo-500 text-white text-[9px] font-semibold px-1 py-0.5 rounded shadow-sm mb-0.5">
          {{ formatHour(currentTimeDecimal) }}
        </span>
        <div class="w-px h-14 bg-indigo-500/50"></div>
      </div>
    </div>

    <!-- Timeline Bar -->
    <div class="relative h-8 bg-slate-100 rounded-lg overflow-visible group/timeline border border-slate-200 shadow-inner">
      <!-- Subtle grid lines -->
      <div class="absolute inset-0 flex justify-between px-0.5 pointer-events-none">
        <div v-for="h in 25" :key="h" class="w-[1px] h-full" :class="(h-1) % 6 === 0 ? 'bg-slate-300' : 'bg-slate-200/50'"></div>
      </div>
      
      <!-- Shifts -->
      <div 
        v-for="(shift, index) in shifts" 
        :key="index"
        class="absolute top-1 bottom-1 rounded-md transition-all flex items-center justify-center cursor-help shadow-sm border border-white/20 z-10"
        :class="shift.type === 'work' ? 'bg-gradient-to-r from-sky-400 to-sky-500 hover:from-sky-500 hover:to-sky-600' : 'bg-gradient-to-r from-slate-300 to-slate-400 hover:from-slate-400 hover:to-slate-500'"
        :style="getStyle(shift)"
        @mouseenter="showTooltip($event, shift)"
        @mousemove="showTooltip($event, shift)"
        @mouseleave="hideTooltip"
      >
      </div>

      <!-- Custom Tooltip -->
      <div 
        v-if="hoveredShift"
        class="absolute z-50 bg-slate-900 text-white text-xs p-3 rounded-lg shadow-xl border border-slate-700 pointer-events-none whitespace-nowrap transform -translate-x-1/2"
        :style="{ left: `${tooltipPosition.x}px`, top: `${tooltipPosition.y}px` }"
      >
        <div class="flex items-center gap-2 mb-1">
          <div class="w-2 h-2 rounded-full" :class="hoveredShift.type === 'work' ? 'bg-sky-400' : 'bg-slate-400'"></div>
          <span class="font-semibold uppercase tracking-wider text-[10px] text-slate-300">
            {{ hoveredShift.type === 'work' ? 'Jornada de Trabajo' : 'Pausa / Descanso' }}
          </span>
        </div>
        <div class="font-mono font-semibold text-sm">
          {{ formatHour(hoveredShift.start) }} <span class="text-slate-500 font-sans font-normal mx-1">a</span> {{ formatHour(hoveredShift.end) }}
        </div>
        <div class="text-[10px] text-slate-400 mt-1 font-medium">
          Duración: {{ formatHour(hoveredShift.end - hoveredShift.start) }}h
        </div>
        <!-- Tooltip Arrow -->
        <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 rotate-45 border-b border-r border-slate-700"></div>
      </div>
    </div>
  </div>
</template>
