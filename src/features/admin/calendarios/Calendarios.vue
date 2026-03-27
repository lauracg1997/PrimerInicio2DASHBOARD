<script setup lang="ts">
import { ref } from 'vue';
import Card from '@/components/common/Card.vue';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, 
  Clock, MapPin, Users, Info, Plus, Filter
} from 'lucide-vue-next';

const currentMonth = ref('Marzo 2026');
const days = Array.from({ length: 31 }, (_, i) => i + 1);
const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const events = ref([
  { day: 5, title: 'Reunión de Equipo', time: '10:00', type: 'reunion' },
  { day: 12, title: 'Formación Interna', time: '15:30', type: 'formacion' },
  { day: 19, title: 'Día del Padre (Festivo)', time: 'Todo el día', type: 'festivo' },
  { day: 25, title: 'Cumpleaños de Ana', time: 'Todo el día', type: 'cumple' },
]);

const getEventsForDay = (day: number) => {
  return events.value.filter(e => e.day === day);
};

const getEventColor = (type: string) => {
  switch (type) {
    case 'reunion': return 'bg-indigo-500';
    case 'formacion': return 'bg-sky-500';
    case 'festivo': return 'bg-rose-500';
    case 'cumple': return 'bg-amber-400';
    default: return 'bg-slate-400';
  }
};
</script>

<template>
  <div class="p-6 space-y-6 max-w-[1600px] mx-auto">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Calendario Laboral</h2>
        <p class="text-slate-500 text-sm font-medium">Consulta festivos, eventos y turnos asignados</p>
      </div>
      
      <div class="flex items-center gap-3">
        <div class="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <button class="p-2.5 hover:bg-slate-50 transition-colors border-r border-slate-100"><ChevronLeft :size="18" class="text-slate-400" /></button>
          <div class="px-6 py-2.5 font-bold text-slate-700 text-sm">{{ currentMonth }}</div>
          <button class="p-2.5 hover:bg-slate-50 transition-colors border-l border-slate-100"><ChevronRight :size="18" class="text-slate-400" /></button>
        </div>
        <button class="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2">
          <Plus :size="18" />
          Solicitar Ausencia
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Calendar Grid -->
      <div class="lg:col-span-8">
        <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="grid grid-cols-7 border-b border-slate-50">
            <div v-for="day in weekDays" :key="day" class="py-4 text-center text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
              {{ day }}
            </div>
          </div>
          
          <div class="grid grid-cols-7 auto-rows-[120px] md:auto-rows-[140px]">
            <div 
              v-for="day in days" 
              :key="day" 
              class="border-r border-b border-slate-50 p-2 hover:bg-slate-50/50 transition-colors group relative"
            >
              <span :class="[
                'text-sm font-semibold inline-flex items-center justify-center w-7 h-7 rounded-lg transition-all',
                day === 24 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 group-hover:text-slate-600'
              ]">
                {{ day }}
              </span>
              
              <div class="mt-2 space-y-1 overflow-hidden">
                <div 
                  v-for="event in getEventsForDay(day)" 
                  :key="event.title"
                  class="px-2 py-1 rounded-md text-[9px] font-bold text-white truncate flex items-center gap-1"
                  :class="getEventColor(event.type)"
                >
                  <div class="w-1 h-1 rounded-full bg-white shrink-0"></div>
                  {{ event.title }}
                </div>
              </div>
              
              <!-- Indicator for more events -->
              <div v-if="getEventsForDay(day).length > 2" class="absolute bottom-2 right-2 text-[8px] font-semibold text-slate-300 uppercase">
                +{{ getEventsForDay(day).length - 2 }} más
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Side Information -->
      <div class="lg:col-span-4 space-y-6">
        <!-- Legend -->
        <Card title="Leyenda" variant="white">
          <div class="space-y-3">
            <div v-for="type in ['reunion', 'formacion', 'festivo', 'cumple']" :key="type" class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-3 h-3 rounded-full" :class="getEventColor(type)"></div>
                <span class="text-xs font-bold text-slate-600 uppercase tracking-widest">{{ type }}</span>
              </div>
              <span class="text-[10px] font-bold text-slate-400">
                {{ type === 'festivo' ? '2 días' : '1 evento' }}
              </span>
            </div>
          </div>
        </Card>

        <!-- Upcoming Events -->
        <Card title="Próximos Eventos" variant="blue">
          <div class="space-y-4">
            <div v-for="event in events.slice(0, 3)" :key="event.title" class="p-4 bg-white/50 rounded-2xl border border-white/50 hover:bg-white transition-all cursor-pointer group">
              <div class="flex items-start justify-between mb-2">
                <div class="flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full" :class="getEventColor(event.type)"></div>
                  <h4 class="font-semibold text-slate-800 text-sm">{{ event.title }}</h4>
                </div>
                <span class="text-[10px] font-semibold text-indigo-600 uppercase">{{ event.day }} Mar</span>
              </div>
              <div class="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <div class="flex items-center gap-1">
                  <Clock :size="12" />
                  {{ event.time }}
                </div>
                <div class="flex items-center gap-1">
                  <MapPin :size="12" />
                  Oficina
                </div>
              </div>
            </div>
          </div>
        </Card>

        <!-- Quick Actions -->
        <div class="bg-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
          <div class="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div class="relative z-10">
            <h3 class="font-semibold text-lg mb-2">¿Necesitas un día libre?</h3>
            <p class="text-indigo-100 text-xs font-medium mb-6 leading-relaxed">
              Solicita tus vacaciones o días de asuntos propios directamente desde aquí.
            </p>
            <button class="w-full py-3 bg-white text-indigo-600 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition-all shadow-lg">
              GESTIONAR AUSENCIAS
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
