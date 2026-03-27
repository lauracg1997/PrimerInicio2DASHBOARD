<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import draggable from 'vuedraggable';
import { 
  Users, 
  Clock, 
  Calendar as CalendarIcon, 
  ChevronRight,
  FileText,
  Star,
  Cake,
  HeartPulse,
  Check,
  X,
  Filter,
  Send,
  ShieldCheck,
  PartyPopper,
  Megaphone,
  Flame,
  Smile,
  Meh,
  Frown,
  Zap,
  Info,
  GripVertical,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Square,
  RectangleHorizontal,
  RectangleVertical
} from 'lucide-vue-next';
import { Motion } from '@motionone/vue';
import Card from '@/components/common/Card.vue';
import { useAppState } from '@/store/appState';

import { useRouter } from 'vue-router';
const { state, setClockIn, setPaused } = useAppState();
const router = useRouter();

// Current Time Display
const currentTimeDisplay = computed(() => {
  const hours = Math.floor(state.secondsToday / 3600);
  const minutes = Math.floor((state.secondsToday % 3600) / 60);
  const seconds = state.secondsToday % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

const overtimeDisplay = computed(() => {
  const worked = state.secondsToday / 3600;
  const target = state.user.targetHours || 8;
  const extra = Math.max(0, worked - target);
  if (extra === 0) return '0h';
  const h = Math.floor(extra);
  const m = Math.round((extra - h) * 60);
  return `+${h}h ${m}m`;
});

// Widget visibility state
const visibleWidgets = ref({
  events: true,
  welcome: true,
  equipo: true,
  fichajes: true,
  ausencias: true,
  calendario: true,
  informes: true,
  festivos: true,
  cumpleanos: true,
  mood: true
});

// Default Draggable Widgets List
const defaultWidgets = [
  { id: 'welcome', title: 'Bienvenida', cols: 8, rows: 2, isMinimized: false },
  { id: 'mood', title: 'Bienestar', cols: 4, rows: 2, isMinimized: false },
  { id: 'equipo', title: 'Equipo', cols: 8, rows: 2, isMinimized: false },
  { id: 'fichajes', title: 'Solicitudes', cols: 4, rows: 2, isMinimized: false },
  { id: 'events', title: 'Hoy', cols: 4, rows: 1, isMinimized: false },
  { id: 'ausencias', title: 'Ausencias', cols: 4, rows: 1, isMinimized: false },
  { id: 'calendario', title: 'Calendario', cols: 8, rows: 2, isMinimized: false },
  { id: 'informes', title: 'Informes', cols: 4, rows: 1, isMinimized: false },
  { id: 'festivos', title: 'Festivos', cols: 4, rows: 1, isMinimized: false },
  { id: 'cumpleanos', title: 'Cumpleaños', cols: 4, rows: 1, isMinimized: false }
];

const dashboardWidgets = ref([...defaultWidgets]);

const getWidgetSizeClass = (widget: any) => {
  const colMap: Record<number, string> = { 4: 'lg:col-span-4', 8: 'lg:col-span-8', 12: 'lg:col-span-12' };
  const rowMap: Record<number, string> = { 1: 'lg:row-span-1', 2: 'lg:row-span-2', 3: 'lg:row-span-3' };
  return `${colMap[widget.cols] || 'lg:col-span-4'} ${rowMap[widget.rows] || 'lg:row-span-1'}`;
};

const toggleMinimize = (id: string) => {
  const widget = dashboardWidgets.value.find(w => w.id === id);
  if (widget) widget.isMinimized = !widget.isMinimized;
};

const cycleWidth = (id: string) => {
  const widget = dashboardWidgets.value.find(w => w.id === id);
  if (widget) {
    if (widget.cols === 4) widget.cols = 8;
    else if (widget.cols === 8) widget.cols = 12;
    else widget.cols = 4;
  }
};

const cycleHeight = (id: string) => {
  const widget = dashboardWidgets.value.find(w => w.id === id);
  if (widget) {
    if (widget.rows === 1) widget.rows = 2;
    else if (widget.rows === 2) widget.rows = 3;
    else widget.rows = 1;
  }
};

// Persistence logic
onMounted(() => {
  const savedOrder = localStorage.getItem('dashboard_widget_order');
  if (savedOrder) {
    try {
      const parsed = JSON.parse(savedOrder);
      if (Array.isArray(parsed)) {
        // Merge with default to ensure new widgets are added if any, and filter out nulls
        const merged = parsed.filter((w: any) => w && w.id && defaultWidgets.find(dw => dw.id === w.id));
        const missing = defaultWidgets.filter(dw => !merged.find((w: any) => w.id === dw.id));
        dashboardWidgets.value = [...merged, ...missing];
      }
    } catch (e) {
      console.error('Error loading widget order', e);
    }
  }
});

watch(dashboardWidgets, (newVal) => {
  localStorage.setItem('dashboard_widget_order', JSON.stringify(newVal));
}, { deep: true });

const toggleWidget = (key: keyof typeof visibleWidgets.value) => {
  visibleWidgets.value[key] = false;
};

const sendReport = () => {
  alert(`Informe de bienestar enviado con nivel de energía: ${energyLevel.value}%`);
};

// Energy Tracker State
const energyLevel = ref(50);
const teamMood = ref(85); // Mock average for Admin/HR

const departments = ['Todos', 'IT', 'RRHH', 'Ventas', 'Marketing', 'Operaciones'];
const selectedDept = ref('Todos');

const employees = ref([
  { name: 'AT', fullName: 'Ana Torres', dept: 'IT', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'MJ', fullName: 'Mario Jiménez', dept: 'RRHH', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'RS', fullName: 'Rosa Sánchez', dept: 'Ventas', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'PA', fullName: 'Pedro Alva', dept: 'Marketing', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'NC', fullName: 'Noelia Cano', dept: 'IT', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'MC', fullName: 'Marta Costa', dept: 'Operaciones', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'IP', fullName: 'Iván Parra', dept: 'IT', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'PM', fullName: 'Paula Machado', dept: 'Ventas', status: 'online', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'AF', fullName: 'Antonio F.', dept: 'Operaciones', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'DR', fullName: 'Diana Ruiz', dept: 'RRHH', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'LC', fullName: 'Luis Cano', dept: 'Marketing', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'JM', fullName: 'Juan Marín', dept: 'IT', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'IG', fullName: 'Inés Gil', dept: 'Ventas', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'EP', fullName: 'Elena Pons', dept: 'Operaciones', status: 'offline', color: 'bg-slate-100 text-slate-500' },
  { name: 'VF', fullName: 'Victor Faz', dept: 'IT', status: 'offline', color: 'bg-slate-100 text-slate-500' },
]);

const filteredOnline = computed(() => {
  return employees.value.filter(e => e.status === 'online' && (selectedDept.value === 'Todos' || e.dept === selectedDept.value));
});

const filteredOffline = computed(() => {
  return employees.value.filter(e => e.status === 'offline' && (selectedDept.value === 'Todos' || e.dept === selectedDept.value));
});

const fichajeRequests = ref([
  { id: 1, name: 'Paula Machado', action: 'solicita añadir un fichaje', time: '19/03/2026 16:00 - 18:30', initials: 'PM' }
]);

const reports = ref([
  { title: 'Informe de fichajes diarios' },
  { title: 'Saldo de horas total' }
]);

const upcomingHolidays = ref([
  { name: 'Viernes Santo', date: '03 Abr', color: 'bg-rose-50 text-rose-600' },
  { name: 'Lunes de Pascua', date: '06 Abr', color: 'bg-indigo-50 text-indigo-600' },
]);

const upcomingBirthdays = ref([
  { name: 'Carlos Ruiz', date: '28 Mar', initials: 'CR' },
  { name: 'Ana Belén', date: '02 Abr', initials: 'AB' },
]);

const currentMonth = ref('Marzo 2026');
const daysInMonth = 31;
const selectedDay = ref(25);

// Special Events for Today (Linked to Calendar)
const todayEvents = computed(() => {
  const events = [];
  // Mock check for today (March 25th)
  if (selectedDay.value === 25) {
    events.push({ 
      type: 'birthday', 
      name: 'Ana Torres', 
      icon: PartyPopper,
      color: 'bg-sky-50 text-sky-600 border-sky-100',
      badge: 'Cumpleaños'
    });
    events.push({ 
      type: 'event', 
      name: 'Reunión de Planificación Trimestral', 
      location: 'Sala de Conferencias A', 
      icon: Megaphone,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      badge: 'Evento Corporativo'
    });
  }
  return events;
});

</script>

<template>
  <div class="p-4 md:p-6 lg:p-8 space-y-8 bg-slate-50/50 min-h-screen">
    <div class="flex items-center justify-between mb-2">
      <h1 class="text-2xl font-bold text-slate-800 tracking-tight">Dashboard</h1>
      <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm">Puedes arrastrar los paneles para reorganizarlos</p>
    </div>

    <!-- Draggable Grid -->
    <draggable 
      v-model="dashboardWidgets" 
      item-key="id"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 auto-rows-min"
      handle=".drag-handle"
      ghost-class="opacity-50"
    >
      <template #item="{ element }">
        <div :class="[getWidgetSizeClass(element), element.isMinimized ? 'lg:row-span-1 h-fit' : '']" class="group/widget relative transition-all duration-300">
          <!-- Widget Controls Overlay -->
          <div class="absolute top-4 left-4 z-30 flex items-center gap-1 opacity-0 group-hover/widget:opacity-100 transition-all duration-300 transform translate-y-[-10px] group-hover/widget:translate-y-0">
            <div class="drag-handle p-2 bg-white/90 backdrop-blur-md shadow-xl rounded-xl border border-slate-200 text-slate-400 hover:text-slate-900 cursor-grab active:cursor-grabbing transition-all hover:scale-110" title="Mover">
              <GripVertical :size="14" />
            </div>
            <div class="flex items-center bg-white/90 backdrop-blur-md shadow-xl rounded-xl border border-slate-200 p-1 gap-1">
              <button @click="toggleMinimize(element.id)" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all" :title="element.isMinimized ? 'Expandir' : 'Minimizar'">
                <component :is="element.isMinimized ? Maximize2 : Minimize2" :size="14" />
              </button>
              <template v-if="!element.isMinimized">
                <div class="w-px h-4 bg-slate-200 mx-0.5"></div>
                <button @click="cycleWidth(element.id)" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all" title="Cambiar Ancho">
                  <RectangleHorizontal :size="14" />
                </button>
                <button @click="cycleHeight(element.id)" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all" title="Cambiar Alto">
                  <RectangleVertical :size="14" />
                </button>
              </template>
            </div>
          </div>

          <!-- Resize Handle (Bottom Right) -->
          <button 
            v-if="!element.isMinimized"
            @click="cycleWidth(element.id)"
            class="absolute bottom-4 right-4 z-30 p-2 bg-white/80 backdrop-blur-sm shadow-lg rounded-xl border border-slate-100 text-slate-300 hover:text-indigo-600 hover:border-indigo-100 opacity-0 group-hover/widget:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95"
            title="Redimensionar"
          >
            <Square :size="12" class="rotate-45" />
          </button>

          <!-- Welcome Card -->
          <template v-if="element.id === 'welcome' && visibleWidgets.welcome">
            <Motion 
              :initial="{ opacity: 0, y: 20 }"
              :animate="{ opacity: 1, y: 0 }"
              class="bg-[#00AEEF] rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-sky-200/50 group h-full flex flex-col justify-center min-h-[120px]"
            >
              <button @click="toggleWidget('welcome')" class="absolute top-6 right-6 z-20 text-white/60 hover:text-white transition-colors">
                <X :size="16" />
              </button>

              <div class="relative z-10" v-show="!element.isMinimized">
                <div class="flex items-center justify-between mb-6">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
                      <ShieldCheck :size="20" />
                    </div>
                    <div>
                      <p class="text-sky-100 text-[10px] font-semibold uppercase tracking-widest opacity-80">Sesión activa</p>
                      <p class="text-xs font-bold text-white uppercase tracking-wider mt-0.5">{{ state.currentRole }}</p>
                    </div>
                  </div>
                </div>
                
                <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div class="space-y-1">
                    <h2 class="text-xl font-medium text-sky-50">Hola {{ state.user.name || 'Laura' }},</h2>
                    <h3 class="text-4xl font-semibold tracking-tighter">!Bienvenid@!</h3>
                    <p class="text-sky-100 text-[11px] font-bold opacity-60 uppercase tracking-widest mt-2">Miércoles, 25 de marzo de 2026</p>
                  </div>

                  <!-- Streak Counter -->
                  <div class="px-4 py-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center gap-3 group/streak hover:bg-white/20 transition-all cursor-default">
                    <Zap :size="20" class="text-sky-300 group-hover/streak:scale-110 transition-transform" />
                    <div>
                      <p class="text-[10px] font-bold uppercase tracking-widest text-sky-100 opacity-70 leading-none">Racha</p>
                      <p class="text-sm font-bold">15 días</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Decorative element -->
              <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
              
              <!-- Minimized View Title -->
              <div v-show="element.isMinimized" class="relative z-10 flex items-center gap-3">
                <ShieldCheck :size="20" class="text-white/80" />
                <h3 class="font-bold text-lg">Bienvenida</h3>
              </div>
            </Motion>
          </template>

          <!-- Mood Tracker Widget -->
          <template v-else-if="element.id === 'mood' && visibleWidgets.mood">
            <Card variant="blue" class="h-full flex flex-col justify-center relative min-h-[120px]">
              <button @click="toggleWidget('mood')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-900 transition-colors z-20">
                <X :size="14" />
              </button>
              
              <div class="flex items-center gap-3 mb-4">
                <div class="p-2 bg-white/50 rounded-xl">
                  <HeartPulse :size="18" class="text-blue-600" />
                </div>
                <h3 class="font-bold text-slate-800 text-xs tracking-tight uppercase">Bienestar</h3>
              </div>

              <div class="relative z-10" v-show="!element.isMinimized">
                <h3 class="text-lg font-bold text-slate-900 tracking-tight mb-1">¿Cómo te sientes hoy?</h3>
                <p class="text-xs text-slate-500 font-medium mb-6">Tu bienestar es nuestra prioridad.</p>

                <!-- Energy Tracker -->
                <div class="mb-8">
                  <div class="flex items-center justify-between mb-4">
                    <label class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Nivel de Energía</label>
                    <span class="text-2xl font-bold text-sky-600">{{ energyLevel }}%</span>
                  </div>
                  <input 
                    type="range" 
                    v-model="energyLevel" 
                    min="0" 
                    max="100" 
                    class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-500 mb-6" 
                  />
                  
                  <div class="flex gap-2">
                    <button @click="router.push({ name: 'bienestar' })" class="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-all">
                      Ver Informe
                    </button>
                    <button @click="sendReport" class="flex-1 py-3 bg-sky-500 text-white rounded-xl font-semibold text-sm hover:bg-sky-600 transition-all shadow-lg shadow-sky-100">
                      Enviar Informe
                    </button>
                  </div>
                </div>

                <!-- Separate Mood Section -->
                <div class="pt-6 border-t border-slate-100">
                  <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Estado de Ánimo</label>
                  <div class="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <button 
                      v-for="(score, emoji) in { '😞': 25, '😐': 50, '🙂': 75, '🤩': 100 }" 
                      :key="emoji"
                      @click="energyLevel = score"
                      class="text-2xl transition-all hover:scale-125"
                      :class="{'grayscale-0 scale-110': energyLevel >= score - 12 && energyLevel <= score + 12, 'grayscale opacity-40': !(energyLevel >= score - 12 && energyLevel <= score + 12)}"
                    >
                      {{ emoji }}
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          </template>

          <!-- Equipo Widget -->
          <template v-else-if="element.id === 'equipo' && visibleWidgets.equipo">
            <Card variant="indigo" class="h-full min-h-[120px]">
              <button @click="toggleWidget('equipo')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-900 transition-colors">
                <X :size="14" />
              </button>
              
              <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-3">
                  <div class="p-2.5 bg-white/50 rounded-2xl">
                    <Users :size="20" class="text-indigo-600" />
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-900 text-sm tracking-tight">Equipo</h3>
                    <p v-show="!element.isMinimized" class="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{{ filteredOnline.length }} activos ahora</p>
                  </div>
                </div>
                
                <div class="relative" v-show="!element.isMinimized">
                  <select 
                    v-model="selectedDept"
                    class="appearance-none bg-white/50 border border-indigo-100 rounded-xl px-4 py-2 text-[10px] font-bold text-slate-600 outline-none cursor-pointer hover:bg-white transition-all pr-10"
                  >
                    <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
                  </select>
                  <ChevronRight :size="12" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-6 h-full" v-show="!element.isMinimized">
                <!-- Activos (Left) -->
                <div class="flex flex-col">
                  <div class="mb-2 flex items-baseline gap-2">
                    <h4 class="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Trabajando</h4>
                    <span class="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">{{ filteredOnline.length }}</span>
                  </div>
                  <div class="p-5 bg-white/40 rounded-3xl border border-emerald-100/50 flex-1 flex flex-col gap-3">
                    <div class="flex flex-wrap gap-3">
                      <Motion 
                        v-for="(emp, index) in filteredOnline.slice(0, 10)" 
                        :key="emp.name"
                        :initial="{ scale: 0, opacity: 0 }"
                        :animate="{ scale: 1, opacity: 1 }"
                        :transition="{ delay: index * 0.05, easing: 'ease-in-out' }"
                        class="relative shrink-0"
                      >
                        <div :class="`w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold ${emp.color} border-2 border-white shadow-sm cursor-help transition-all hover:-translate-y-1 hover:shadow-md`" :title="emp.fullName">
                          {{ emp.name }}
                        </div>
                        <div class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-sm"></div>
                      </Motion>
                      <div v-if="filteredOnline.length > 10" class="w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold bg-slate-100 text-slate-500 border-2 border-white shadow-sm shrink-0">
                        +{{ filteredOnline.length - 10 }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Inactivos (Right) -->
                <div class="flex flex-col">
                  <div class="mb-2 flex items-baseline gap-2">
                    <h4 class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ausentes</h4>
                    <span class="text-xs font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">{{ filteredOffline.length }}</span>
                  </div>
                  <div class="p-5 bg-white/40 rounded-3xl border border-slate-100 flex-1 flex flex-col gap-3">
                    <div class="flex flex-wrap gap-3">
                      <div 
                        v-for="emp in filteredOffline.slice(0, 10)" 
                        :key="emp.name"
                        class="relative shrink-0"
                      >
                        <div :class="`w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold ${emp.color} border-2 border-white shadow-sm cursor-help transition-all hover:-translate-y-1 hover:shadow-md opacity-70`" :title="emp.fullName">
                          {{ emp.name }}
                        </div>
                      </div>
                      <div v-if="filteredOffline.length > 10" class="w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-bold bg-slate-100 text-slate-400 border-2 border-white shadow-sm shrink-0 opacity-70">
                        +{{ filteredOffline.length - 10 }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </template>

          <!-- Fichaje Widget -->
          <template v-else-if="element.id === 'fichajes' && visibleWidgets.fichajes">
            <Card variant="sky" class="h-full min-h-[120px]">
              <button @click="toggleWidget('fichajes')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-600 transition-colors z-20">
                <X :size="14" />
              </button>
              
              <div class="space-y-6">
                <!-- Fichaje Section -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="p-2.5 bg-white/50 rounded-2xl">
                      <Clock :size="20" class="text-[#00AEEF]" />
                    </div>
                    <div>
                      <h3 class="font-bold text-slate-800 text-sm tracking-tight">Fichaje</h3>
                      <p v-show="!element.isMinimized" class="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                        {{ state.isClockedIn ? (state.isPaused ? 'En Pausa' : 'En Curso') : 'Sin Fichar' }}
                      </p>
                    </div>
                  </div>
                  <div class="text-right" v-show="!element.isMinimized">
                    <p class="text-xl font-semibold text-slate-900 tracking-tighter leading-none">{{ currentTimeDisplay }}</p>
                    <p class="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-1" v-if="overtimeDisplay !== '0h'">
                      Extra: {{ overtimeDisplay }}
                    </p>
                  </div>
                </div>

                <div v-show="!element.isMinimized">
                  <div class="flex gap-2 mb-6">
                    <button 
                      @click="setClockIn(!state.isClockedIn)"
                      :class="[
                        'flex-1 h-14 rounded-2xl font-semibold text-[10px] uppercase tracking-widest transition-all shadow-lg',
                        state.isClockedIn 
                          ? 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600' 
                          : 'bg-[#00AEEF] text-white shadow-sky-200 hover:bg-sky-500'
                      ]"
                    >
                      {{ state.isClockedIn ? 'Finalizar' : 'Fichar Entrada' }}
                    </button>
                    <button 
                      v-if="state.isClockedIn"
                      @click="setPaused(!state.isPaused)"
                      class="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-amber-500 hover:border-amber-100 transition-all shadow-sm"
                    >
                      <component :is="state.isPaused ? Send : HeartPulse" :size="20" />
                    </button>
                  </div>

                  <router-link to="/fichajes" class="block text-center text-[10px] font-bold text-[#00AEEF] uppercase tracking-widest hover:underline">
                    Ver historial completo
                  </router-link>

                  <div class="h-px bg-slate-200/50 my-4"></div>

                  <!-- Solicitudes Section -->
                  <div class="flex items-center gap-3 mb-4">
                    <div class="p-2.5 bg-white/50 rounded-2xl">
                      <Clock :size="20" class="text-[#00AEEF]" />
                    </div>
                    <h3 class="font-bold text-slate-800 text-sm tracking-tight">Solicitudes Pendientes</h3>
                  </div>
                  
                  <div class="space-y-4">
                    <div v-for="req in fichajeRequests" :key="req.id" class="flex items-center justify-between group/item">
                      <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-white/50 rounded-2xl flex items-center justify-center text-[10px] font-bold text-slate-500 border border-white shadow-sm group-hover/item:bg-white transition-colors">
                          {{ req.initials }}
                        </div>
                        <div>
                          <p class="text-xs font-bold text-slate-800 leading-tight">{{ req.name }}</p>
                          <p class="text-[9px] text-slate-400 mt-0.5 uppercase font-bold tracking-tighter">{{ req.time }}</p>
                        </div>
                      </div>
                      <div class="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                        <button class="w-7 h-7 bg-emerald-500 text-white rounded-lg flex items-center justify-center hover:bg-emerald-600 transition-all">
                          <Check :size="12" />
                        </button>
                        <button class="w-7 h-7 bg-rose-500 text-white rounded-lg flex items-center justify-center hover:bg-rose-600 transition-all">
                          <X :size="12" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </template>

          <!-- Special Events Card -->
          <template v-else-if="element.id === 'events' && todayEvents.length > 0 && visibleWidgets.events">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('events')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-900 transition-colors z-20">
                <X :size="14" />
              </button>

              <div class="flex items-center gap-3 mb-6">
                <div class="p-2.5 bg-slate-100 rounded-2xl">
                  <Megaphone :size="20" class="text-slate-600" />
                </div>
                <h3 class="font-bold text-slate-800 text-sm tracking-tight">Hoy</h3>
              </div>

              <div class="space-y-4" v-show="!element.isMinimized">
                <Motion 
                  v-for="(event, idx) in todayEvents"
                  :key="idx"
                  :initial="{ opacity: 0, x: -20 }"
                  :animate="{ opacity: 1, x: 0 }"
                  :transition="{ delay: idx * 0.1 }"
                  class="relative"
                >
                  <div 
                    class="flex items-start gap-4 p-4 rounded-2xl border border-slate-50 bg-slate-50/30 hover:bg-white hover:shadow-md transition-all duration-300 group/item cursor-pointer"
                  >
                    <div :class="['w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover/item:scale-110 duration-500', event.type === 'birthday' ? 'bg-white text-sky-500' : 'bg-white text-indigo-500']">
                      <component :is="event.icon" :size="20" stroke-width="2" />
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between mb-0.5">
                        <span class="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                          {{ event.badge }}
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 tracking-tight truncate text-xs">
                        {{ event.type === 'birthday' ? `Cumpleaños: ${event.name}` : event.name }}
                      </h4>
                      <p class="text-[10px] text-slate-400 font-medium mt-1 flex items-center gap-1">
                        <Clock :size="10" />
                        09:00 AM
                      </p>
                    </div>
                  </div>
                </Motion>
              </div>
            </Card>
          </template>

          <!-- Absence Requests -->
          <template v-else-if="element.id === 'ausencias' && visibleWidgets.ausencias">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('ausencias')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-900 transition-colors">
                <X :size="14" />
              </button>

              <div class="flex items-center gap-3 mb-6">
                <div class="p-2.5 bg-rose-50 rounded-2xl">
                  <HeartPulse :size="20" class="text-rose-500" />
                </div>
                <h3 class="font-bold text-slate-800 text-sm tracking-tight">Ausencias</h3>
              </div>
              <div v-show="!element.isMinimized" class="flex flex-col items-center justify-center py-8 text-slate-400 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                <p class="text-[11px] font-medium italic">Sin solicitudes</p>
              </div>
            </Card>
          </template>

          <!-- Calendar -->
          <template v-else-if="element.id === 'calendario' && visibleWidgets.calendario">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('calendario')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-600 transition-colors">
                <X :size="14" />
              </button>

              <div class="flex items-center justify-between mb-8">
                <div class="flex items-center gap-3">
                  <div class="p-2.5 bg-indigo-50 rounded-2xl">
                    <CalendarIcon :size="20" class="text-indigo-600" />
                  </div>
                  <h3 class="font-bold text-slate-800 text-sm tracking-tight">Calendario</h3>
                </div>
                <button v-show="!element.isMinimized" class="px-4 py-2 bg-slate-900 text-white text-[10px] font-semibold uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
                  Planificar
                </button>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-8" v-show="!element.isMinimized">
                <div class="px-2">
                  <div class="flex items-center justify-between mb-6">
                    <button class="text-sm font-semibold text-slate-900 flex items-center gap-2 group/month">
                      {{ currentMonth }}
                      <ChevronRight :size="16" class="rotate-90 text-slate-300 group-hover/month:text-indigo-600 transition-colors" />
                    </button>
                    <div class="flex items-center gap-2">
                      <button class="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><ChevronRight :size="18" class="rotate-180" /></button>
                      <button class="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-50 rounded-xl transition-all"><ChevronRight :size="18" /></button>
                    </div>
                  </div>

                  <div class="grid grid-cols-7 gap-2 text-center text-[10px] font-semibold text-slate-300 uppercase mb-4 tracking-widest">
                    <span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sa</span><span>Do</span>
                  </div>
                  
                  <div class="grid grid-cols-7 gap-2">
                    <div v-for="i in 3" :key="'empty-'+i"></div>
                    <button 
                      v-for="day in daysInMonth" 
                      :key="day"
                      class="w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold transition-all relative group/day"
                      :class="day === selectedDay ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'hover:bg-indigo-50 text-slate-600'"
                      @click="selectedDay = day"
                    >
                      {{ day }}
                      <div v-if="day === 25" class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></div>
                    </button>
                  </div>
                </div>

                <div class="space-y-4">
                  <div class="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                    <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Eventos del día</p>
                    <p class="text-xs font-bold text-slate-600">{{ todayEvents.length }} eventos programados</p>
                  </div>
                  <div class="p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100">
                    <p class="text-[10px] font-semibold text-indigo-400 uppercase tracking-widest mb-1">Próximo Festivo</p>
                    <p class="text-xs font-bold text-indigo-900">Viernes Santo (03 Abr)</p>
                  </div>
                </div>
              </div>
            </Card>
          </template>

          <!-- Latest Reports -->
          <template v-else-if="element.id === 'informes' && visibleWidgets.informes">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('informes')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-600 transition-colors">
                <X :size="14" />
              </button>

              <div class="flex items-center gap-3 mb-6">
                <div class="p-2.5 bg-emerald-50 rounded-2xl">
                  <FileText :size="20" class="text-emerald-600" />
                </div>
                <h3 class="font-bold text-slate-800 text-sm tracking-tight">Informes</h3>
              </div>
              <div class="space-y-3" v-show="!element.isMinimized">
                <div v-for="report in reports" :key="report.title" class="flex items-center justify-between p-4 bg-slate-50 rounded-[1.5rem] group/report cursor-pointer hover:bg-slate-900 transition-all duration-300">
                  <span class="text-xs font-bold text-slate-700 group-hover/report:text-white transition-colors">{{ report.title }}</span>
                  <div class="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover/report:bg-white/20 group-hover/report:text-white transition-all">
                    <ChevronRight :size="16" />
                  </div>
                </div>
              </div>
            </Card>
          </template>

          <!-- Upcoming Holidays -->
          <template v-else-if="element.id === 'festivos' && visibleWidgets.festivos">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('festivos')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-600 transition-colors">
                <X :size="14" />
              </button>

              <div class="flex items-center gap-3 mb-6">
                <div class="p-2.5 bg-amber-50 rounded-2xl">
                  <Star :size="20" class="text-amber-500" />
                </div>
                <h3 class="font-bold text-slate-800 text-sm tracking-tight">Festivos</h3>
              </div>
              <div class="space-y-4" v-show="!element.isMinimized">
                <Motion 
                  v-for="(holiday, index) in upcomingHolidays" 
                  :key="holiday.name"
                  :initial="{ opacity: 0, x: 20 }"
                  :animate="{ opacity: 1, x: 0 }"
                  :transition="{ delay: index * 0.1 }"
                  class="flex items-center gap-4 p-4 rounded-[1.5rem] border border-slate-100 bg-white hover:border-indigo-100 hover:shadow-md transition-all cursor-default"
                >
                  <div :class="`flex flex-col items-center justify-center w-14 h-14 rounded-2xl ${holiday.color} shadow-sm border border-current/10`">
                    <span class="text-[9px] font-semibold uppercase opacity-70 tracking-tighter">{{ holiday.date.split(' ')[1] }}</span>
                    <span class="text-xl font-semibold leading-none">{{ holiday.date.split(' ')[0] }}</span>
                  </div>
                  <div>
                    <p class="text-xs font-semibold text-slate-900">{{ holiday.name }}</p>
                    <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Nacional</p>
                  </div>
                </Motion>
              </div>
            </Card>
          </template>

          <!-- Birthdays -->
          <template v-else-if="element.id === 'cumpleanos' && visibleWidgets.cumpleanos">
            <Card variant="white" class="h-full min-h-[120px]">
              <button @click="toggleWidget('cumpleanos')" class="absolute top-6 right-6 text-slate-500 hover:text-slate-600 transition-colors">
                <X :size="14" />
              </button>

              <div class="flex items-center gap-3 mb-6">
                <div class="p-2.5 bg-sky-50 rounded-2xl">
                  <Cake :size="20" class="text-sky-500" />
                </div>
                <h3 class="font-bold text-slate-800 text-sm tracking-tight">Cumpleaños</h3>
              </div>
              
              <div class="space-y-4" v-show="!element.isMinimized">
                <Motion 
                  v-for="(bday, index) in upcomingBirthdays" 
                  :key="bday.name"
                  :initial="{ opacity: 0, scale: 0.95 }"
                  :animate="{ opacity: 1, scale: 1 }"
                  :whileHover="{ scale: 1.02 }"
                  :transition="{ delay: index * 0.1 }"
                  class="flex items-center gap-4 p-4 bg-slate-50 rounded-[1.5rem] border border-transparent hover:border-sky-100 hover:bg-white hover:shadow-md transition-all duration-300 group/bday cursor-pointer"
                >
                  <div class="relative">
                    <div class="w-14 h-16 bg-white rounded-2xl border border-slate-100 flex flex-col items-center overflow-hidden shadow-sm group-hover/bday:border-sky-200 transition-colors">
                      <div class="w-full h-4 bg-sky-500 flex items-center justify-center">
                        <div class="flex gap-1">
                          <div class="w-1 h-1 bg-white/50 rounded-full"></div>
                          <div class="w-1 h-1 bg-white/50 rounded-full"></div>
                        </div>
                      </div>
                      <div class="flex-1 flex flex-col items-center justify-center">
                        <span class="text-[9px] font-semibold text-sky-400 uppercase leading-none">{{ bday.date.split(' ')[1] }}</span>
                        <span class="text-xl font-semibold text-slate-900 leading-tight">{{ bday.date.split(' ')[0] }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="flex-1">
                    <p class="text-sm font-semibold text-slate-900">{{ bday.name }}</p>
                    <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">¡Felicítale!</p>
                  </div>
                </Motion>
              </div>
            </Card>
          </template>
        </div>
      </template>
    </draggable>
  </div>
</template>

<style scoped>
.shadow-sky-100 {
  box-shadow: 0 20px 25px -5px rgba(0, 174, 239, 0.1), 0 8px 10px -6px rgba(0, 174, 239, 0.1);
}

/* Custom select styling to remove default arrow and add our icon */
select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}
</style>

