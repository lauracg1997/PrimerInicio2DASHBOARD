<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  ChevronRight, 
  Upload, 
  Activity,
  Heart,
  Thermometer,
  Stethoscope,
  FileText,
  Flag,
  Send,
  Plus,
  Ambulance,
  Home,
  Briefcase,
  Camera,
  X,
  ChevronLeft,
  Info
} from 'lucide-vue-next';
import { Motion } from '@motionone/vue';
import Card from '@/components/common/Card.vue';

// --- State & Data ---
const currentDate = ref(new Date());
const selectedRange = ref<{ start: Date | null, end: Date | null }>({ start: null, end: null });
const showAbsenceModal = ref(false);
const absenceReason = ref('');
const requestStatus = ref('none'); // 'none', 'sent', 'manager', 'hr', 'ready'

// Vacation Stats
const stats = ref({
  total: 30,
  enjoyed: 10,
  pending: 3,
  carriedOver: 5, // Vacaciones atrasadas
});

const availableDays = computed(() => {
  return stats.value.total + stats.value.carriedOver - stats.value.enjoyed - stats.value.pending;
});

const selectedDaysCount = computed(() => {
  if (!selectedRange.value.start || !selectedRange.value.end) return 0;
  const diffTime = Math.abs(selectedRange.value.end.getTime() - selectedRange.value.start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
});

const isOverLimit = computed(() => {
  return selectedDaysCount.value > availableDays.value;
});

// Mock Teammates for Timeline
const teammates = [
  { id: 1, name: 'Pepe', avatar: 'https://i.pravatar.cc/150?u=pepe', vacations: [{ start: 1, end: 15 }] },
  { id: 2, name: 'Ana', avatar: 'https://i.pravatar.cc/150?u=ana', vacations: [{ start: 10, end: 20 }] },
  { id: 3, name: 'Luis', avatar: 'https://i.pravatar.cc/150?u=luis', vacations: [{ start: 22, end: 28 }] },
  { id: 4, name: 'Marta', avatar: 'https://i.pravatar.cc/150?u=marta', vacations: [{ start: 5, end: 12 }] },
];

// Mock Holidays
const holidays = [
  { day: 1, name: 'Año Nuevo' },
  { day: 6, name: 'Reyes Magos' },
  { day: 20, name: 'Festivo Local' },
];

// --- Calendar Logic ---
const daysInMonth = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  
  // Adjust firstDay to start on Monday (0=Sun, 1=Mon...)
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  
  const result = [];
  // Padding
  for (let i = 0; i < offset; i++) result.push(null);
  // Actual days
  for (let i = 1; i <= days; i++) {
    const date = new Date(year, month, i);
    result.push({
      day: i,
      date,
      isHoliday: holidays.some(h => h.day === i),
      isWeekend: [0, 6].includes(date.getDay()),
      teammatesOff: teammates.filter(t => t.vacations.some(v => i >= v.start && i <= v.end))
    });
  }
  return result;
});

const monthName = computed(() => {
  return currentDate.value.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
});

const selectDay = (day: number) => {
  const date = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth(), day);
  
  if (!selectedRange.value.start || (selectedRange.value.start && selectedRange.value.end)) {
    selectedRange.value.start = date;
    selectedRange.value.end = null;
  } else {
    const tempStart = date < selectedRange.value.start ? date : selectedRange.value.start;
    const tempEnd = date < selectedRange.value.start ? selectedRange.value.start : date;
    
    selectedRange.value.start = tempStart;
    selectedRange.value.end = tempEnd;
  }
};

const isInRange = (date: Date) => {
  if (!selectedRange.value.start || !selectedRange.value.end) return false;
  return date >= selectedRange.value.start && date <= selectedRange.value.end;
};

const isStart = (date: Date) => selectedRange.value.start?.getTime() === date.getTime();
const isEnd = (date: Date) => selectedRange.value.end?.getTime() === date.getTime();

const conflictWarning = computed(() => {
  if (!selectedRange.value.start || !selectedRange.value.end) return false;
  // Check if any day in range has > 3 teammates off
  const start = selectedRange.value.start.getDate();
  const end = selectedRange.value.end.getDate();
  for (let i = start; i <= end; i++) {
    const dayData = daysInMonth.value.find(d => d?.day === i);
    if (dayData && dayData.teammatesOff.length >= 3) return true;
  }
  return false;
});

const sendRequest = () => {
  requestStatus.value = 'sent';
  setTimeout(() => requestStatus.value = 'manager', 2000);
};

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1);
};

const prevMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1);
};

</script>

<template>
  <div class="p-6 space-y-8 max-w-7xl mx-auto pb-24">
    <header class="flex flex-col gap-2">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight">Mi Descanso</h1>
      <p class="text-slate-500">Gestiona tus vacaciones y ausencias de forma inteligente.</p>
    </header>

    <!-- 1. El Panel de Control: El Contador de "Batería" -->
    <section class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card class="md:col-span-4 overflow-hidden" variant="white">
        <div class="p-6 space-y-6">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Activity class="text-indigo-500" :size="20" />
              Saldo de Vacaciones
            </h2>
            <span class="text-2xl font-black text-slate-900">{{ availableDays }} <span class="text-sm font-medium text-slate-400">días libres</span></span>
          </div>

          <!-- Battery Bar -->
          <div class="space-y-3">
            <div class="h-6 w-full bg-slate-100 rounded-full flex overflow-hidden border border-slate-50 shadow-inner">
              <div 
                class="h-full bg-indigo-500 transition-all duration-1000" 
                :style="{ width: `${(stats.enjoyed / (stats.total + stats.carriedOver)) * 100}%` }"
                title="Disfrutados"
              ></div>
              <div 
                class="h-full bg-amber-400 animate-pulse transition-all duration-1000" 
                :style="{ width: `${(stats.pending / (stats.total + stats.carriedOver)) * 100}%` }"
                title="Pendientes"
              ></div>
              <div 
                class="h-full bg-emerald-400 transition-all duration-1000" 
                :style="{ width: `${(stats.carriedOver / (stats.total + stats.carriedOver)) * 100}%` }"
                title="Atrasadas"
              ></div>
              <div class="flex-1 bg-slate-200/50"></div>
            </div>
            
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-slate-300"></div>
                <span class="text-xs font-bold text-slate-500 uppercase">Totales: {{ stats.total }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-indigo-500"></div>
                <span class="text-xs font-bold text-slate-500 uppercase">Disfrutados: {{ stats.enjoyed }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-amber-400"></div>
                <span class="text-xs font-bold text-slate-500 uppercase">Pendientes: {{ stats.pending }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-emerald-400"></div>
                <span class="text-xs font-bold text-slate-500 uppercase">Atrasadas: {{ stats.carriedOver }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-slate-200"></div>
                <span class="text-xs font-bold text-slate-500 uppercase">Disponibles: {{ availableDays }}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- 2. Calendario Maestro & Timeline -->
      <div class="lg:col-span-2 space-y-6">
        <Card variant="white" class="overflow-hidden">
          <template #header>
            <div class="flex items-center justify-between w-full p-4 border-b border-slate-50">
              <div class="flex items-center gap-4">
                <h3 class="text-lg font-bold text-slate-800 capitalize">{{ monthName }}</h3>
                <select 
                  :value="currentDate.getFullYear()" 
                  @change="(e) => currentDate = new Date((e.target as HTMLSelectElement).value as any, currentDate.getMonth(), 1)"
                  class="text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg outline-none"
                >
                  <option v-for="y in [2024, 2025, 2026, 2027]" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
              <div class="flex gap-2">
                <button @click="prevMonth" class="p-2 hover:bg-slate-50 rounded-lg transition-colors"><ChevronLeft :size="20" /></button>
                <button @click="nextMonth" class="p-2 hover:bg-slate-50 rounded-lg transition-colors"><ChevronRight :size="20" /></button>
              </div>
            </div>
          </template>

          <div class="p-6">
            <!-- Calendar Grid -->
            <div class="grid grid-cols-7 gap-2 mb-4">
              <div v-for="d in ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']" :key="d" class="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2">
                {{ d }}
              </div>
              
              <div 
                v-for="(day, idx) in daysInMonth" 
                :key="idx"
                class="aspect-square rounded-xl flex flex-col items-center justify-center relative cursor-pointer transition-all group"
                :class="[
                  !day ? 'pointer-events-none' : '',
                  day && isInRange(day.date) ? (isOverLimit ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700') : 'hover:bg-slate-50',
                  day && (isStart(day.date) || isEnd(day.date)) ? (isOverLimit ? 'bg-rose-600 text-white shadow-lg shadow-rose-200 z-10' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 z-10') : '',
                  day && day.isWeekend ? 'bg-slate-50/50 text-slate-400' : ''
                ]"
                @click="day && selectDay(day.day)"
              >
                <span v-if="day" class="text-sm font-bold">{{ day.day }}</span>
                
                <!-- Holiday Icon -->
                <div v-if="day?.isHoliday" class="absolute top-1 right-1">
                  <Flag :size="10" class="text-rose-500 fill-rose-500" />
                </div>

                <!-- Teammates dots -->
                <div v-if="day && day.teammatesOff.length > 0" class="absolute bottom-1 flex gap-0.5">
                  <div v-for="t in day.teammatesOff.slice(0, 3)" :key="t.id" class="w-1 h-1 rounded-full bg-slate-300"></div>
                  <div v-if="day.teammatesOff.length > 3" class="w-1 h-1 rounded-full bg-rose-400"></div>
                </div>
              </div>
            </div>

            <!-- Conflict Warning -->
            <Motion
              v-if="conflictWarning || isOverLimit"
              :initial="{ opacity: 0, y: 10 }"
              :animate="{ opacity: 1, y: 0 }"
              class="p-4 rounded-2xl flex items-start gap-3 mb-6 border"
              :class="isOverLimit ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-amber-50 border-amber-100 text-amber-800'"
            >
              <AlertCircle :size="20" class="shrink-0" />
              <p v-if="isOverLimit" class="text-sm font-medium">Has seleccionado {{ selectedDaysCount }} días, pero solo tienes {{ availableDays }} disponibles (incluyendo vacaciones atrasadas).</p>
              <p v-else class="text-sm font-medium">Esa semana hay poca disponibilidad en tu equipo. La aprobación podría tardar más de lo habitual.</p>
            </Motion>

            <!-- 3. Timeline de Disponibilidad (Complemento) -->
            <div class="pt-6 border-t border-slate-50 space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-black text-slate-400 uppercase tracking-widest">Contexto del Equipo</h4>
                <span class="text-[10px] text-slate-400">Desliza para ver el mes</span>
              </div>
              
              <div class="relative h-12 bg-slate-50 rounded-xl overflow-hidden">
                <!-- Timeline Grid lines -->
                <div class="absolute inset-0 flex justify-between px-2 pointer-events-none">
                  <div v-for="i in 31" :key="i" class="w-px h-full bg-slate-200/50"></div>
                </div>

                <!-- Teammate Bars -->
                <div class="absolute inset-0 flex flex-col justify-center gap-1 px-2">
                  <div v-for="t in teammates" :key="t.id" class="relative h-2 w-full">
                    <div 
                      v-for="(v, vIdx) in t.vacations" 
                      :key="vIdx"
                      class="absolute h-full bg-indigo-200/50 rounded-full flex items-center"
                      :style="{ left: `${(v.start / 31) * 100}%`, width: `${((v.end - v.start) / 31) * 100}%` }"
                    >
                      <img :src="t.avatar" class="w-4 h-4 rounded-full border border-white absolute -left-2 shadow-sm" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <!-- 4. Flujo de Solicitud -->
        <Card v-if="selectedRange.start && selectedRange.end" variant="white">
          <div class="p-6 space-y-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-black text-slate-400 uppercase tracking-widest">Resumen de Solicitud</p>
                <p class="text-lg font-bold text-slate-800">
                  Del {{ selectedRange.start.getDate() }} al {{ selectedRange.end.getDate() }} de {{ monthName.split(' ')[0] }}
                </p>
              </div>
              <button 
                @click="sendRequest"
                v-if="requestStatus === 'none'"
                :disabled="isOverLimit"
                class="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                <Send :size="18" />
                Enviar Solicitud
              </button>
            </div>

            <!-- Stepped Progress Bar -->
            <div v-if="requestStatus !== 'none'" class="pt-4">
              <div class="relative flex justify-between items-center">
                <div class="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 -z-0"></div>
                
                <!-- Step 1: Enviado -->
                <div class="relative z-10 flex flex-col items-center gap-2">
                  <div class="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-100">
                    <Send :size="18" />
                  </div>
                  <span class="text-[10px] font-bold text-slate-700 uppercase">Enviado</span>
                  <span class="text-[8px] text-slate-400">Hoy, 10:15</span>
                </div>

                <!-- Step 2: Manager -->
                <div class="relative z-10 flex flex-col items-center gap-2">
                  <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-all"
                    :class="['manager', 'hr', 'ready'].includes(requestStatus) ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'"
                  >
                    <img src="https://i.pravatar.cc/150?u=boss" class="w-full h-full rounded-full" />
                    <div v-if="['manager', 'hr', 'ready'].includes(requestStatus)" class="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 border-2 border-white">
                      <CheckCircle2 :size="10" />
                    </div>
                  </div>
                  <span class="text-[10px] font-bold uppercase" :class="['manager', 'hr', 'ready'].includes(requestStatus) ? 'text-slate-700' : 'text-slate-400'">Manager</span>
                </div>

                <!-- Step 3: RRHH -->
                <div class="relative z-10 flex flex-col items-center gap-2">
                  <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-all"
                    :class="['hr', 'ready'].includes(requestStatus) ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'"
                  >
                    <FileText :size="18" />
                  </div>
                  <span class="text-[10px] font-bold uppercase" :class="['hr', 'ready'].includes(requestStatus) ? 'text-slate-700' : 'text-slate-400'">RRHH</span>
                </div>

                <!-- Step 4: Ready -->
                <div class="relative z-10 flex flex-col items-center gap-2">
                  <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-md transition-all"
                    :class="requestStatus === 'ready' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'"
                  >
                    <CheckCircle2 :size="18" />
                  </div>
                  <span class="text-[10px] font-bold uppercase" :class="requestStatus === 'ready' ? 'text-slate-700' : 'text-slate-400'">¡Listo!</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <!-- 5. Gestión de Ausencias y Bajas -->
      <div class="space-y-6">
        <Card title="Tus Ausencias" variant="white">
          <div class="space-y-4">
            <div class="flex items-center gap-4 p-4 bg-rose-50 rounded-2xl border border-rose-100">
              <div class="w-12 h-12 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-100">
                <Ambulance :size="24" />
              </div>
              <div>
                <p class="text-xs font-black text-rose-600 uppercase tracking-widest">Baja Médica Actual</p>
                <p class="text-lg font-bold text-rose-900">12 días acumulados</p>
              </div>
            </div>

            <div class="space-y-2">
              <p class="text-xs font-black text-slate-400 uppercase tracking-widest">Historial Reciente</p>
              <div v-for="i in 2" :key="i" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer group border border-transparent hover:border-slate-100">
                <div class="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Home :size="20" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-bold text-slate-700">Mudanza</p>
                  <p class="text-[10px] text-slate-400">15 Feb 2026 • 1 día</p>
                </div>
                <ChevronRight :size="16" class="text-slate-300" />
              </div>
            </div>
          </div>
        </Card>

        <Card title="Documentos" variant="white">
          <div class="space-y-3">
            <div v-for="i in 2" :key="i" class="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer group">
              <div class="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                <FileText :size="16" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-slate-700 truncate">Justificante_Medico_{{ i }}.pdf</p>
              </div>
              <ChevronRight :size="14" class="text-slate-300" />
            </div>
          </div>
        </Card>
      </div>
    </div>

    <!-- Floating Action Button for Absences -->
    <button 
      @click="showAbsenceModal = true"
      class="fixed bottom-8 right-8 w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform z-50 group"
    >
      <Plus :size="32" class="group-hover:rotate-90 transition-transform" />
      <div class="absolute right-20 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        Reportar Ausencia
      </div>
    </button>

    <!-- Absence Modal -->
    <div v-if="showAbsenceModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <Motion
        :initial="{ opacity: 0, scale: 0.9, y: 20 }"
        :animate="{ opacity: 1, scale: 1, y: 0 }"
        class="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        <div class="p-6 border-b border-slate-50 flex items-center justify-between">
          <h3 class="text-xl font-bold text-slate-800">Reportar Ausencia</h3>
          <button @click="showAbsenceModal = false" class="p-2 hover:bg-slate-50 rounded-full transition-colors"><X :size="20" /></button>
        </div>
        
        <div class="p-6 space-y-6">
          <div class="space-y-3">
            <p class="text-xs font-black text-slate-400 uppercase tracking-widest">Selecciona el motivo</p>
            <div class="grid grid-cols-3 gap-3">
              <button 
                v-for="reason in [
                  { id: 'med', label: 'Médica', icon: Ambulance, color: 'text-rose-500', bg: 'bg-rose-50' },
                  { id: 'home', label: 'Mudanza', icon: Home, color: 'text-amber-500', bg: 'bg-amber-50' },
                  { id: 'work', label: 'Deber', icon: Briefcase, color: 'text-indigo-500', bg: 'bg-indigo-50' }
                ]"
                :key="reason.id"
                @click="absenceReason = reason.id"
                class="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all"
                :class="absenceReason === reason.id ? 'border-slate-900 bg-slate-50' : 'border-transparent bg-slate-50/50 hover:bg-slate-50'"
              >
                <component :is="reason.icon" :class="reason.color" :size="24" />
                <span class="text-[10px] font-bold uppercase">{{ reason.label }}</span>
              </button>
            </div>
          </div>

          <div class="space-y-3">
            <p class="text-xs font-black text-slate-400 uppercase tracking-widest">Justificante</p>
            <div class="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center gap-3 hover:border-indigo-400 transition-colors cursor-pointer group">
              <div class="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                <Camera :size="24" />
              </div>
              <p class="text-sm font-bold text-slate-500">Haz una foto al justificante</p>
              <p class="text-[10px] text-slate-400">O arrastra el archivo aquí</p>
            </div>
          </div>

          <button 
            @click="showAbsenceModal = false"
            class="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            Confirmar Reporte
          </button>
        </div>
      </Motion>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Custom animations */
@keyframes pulse-soft {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.animate-pulse-soft {
  animation: pulse-soft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
