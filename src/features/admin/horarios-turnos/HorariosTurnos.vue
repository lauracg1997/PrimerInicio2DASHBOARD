<script setup lang="ts">
import { ref, Ref, computed, watch } from 'vue';
import Card from '@/components/common/Card.vue';
import draggable from 'vuedraggable';
import { Clock, RefreshCw, AlertCircle, Plus, Filter, Calendar, List } from 'lucide-vue-next';
import { useAppState } from '@/store/appState';

const { addNotification } = useAppState();

const activeTab: Ref<string> = ref('planificador');
const userRole = ref('manager');
const selectedMonth = ref(new Date().getMonth());
const selectedYear = ref(new Date().getFullYear());
const selectedWeek = ref(1);
const showTemplateModal = ref(false);
const showMassAssignmentModal = ref(false);
const selectedTemplate = ref(null);
const selectedEmployees = ref<number[]>([]);
const selectedDept = ref('Todos');
const turnosViewMode = ref('calendar'); // 'calendar' or 'list'

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const departments = ['Todos', 'Ventas', 'Marketing', 'IT', 'RRHH'];

const daysInMonth = computed(() => {
  return new Date(selectedYear.value, selectedMonth.value + 1, 0).getDate();
});

// Mock data for "Jornadas Creadas" (Templates)
const jornadas = ref([
  { id: 1, name: 'Oficinas - Horario Invierno', weeklyHours: 41, weeklyDays: 5, daysSummary: ['L', 'M', 'M', 'J', 'V'], employees: 0, breaks: 0, type: 'Horario flexible', createdAt: '2024-04-16' },
  { id: 2, name: 'Jornada 44 horas', weeklyHours: 44, weeklyDays: 5, daysSummary: ['L', 'M', 'M', 'J', 'V'], employees: 1, breaks: 0, type: 'Horario fijo', createdAt: '2024-02-21' },
  { id: 3, name: 'Horario de 6:00 a 12:00', weeklyHours: 40, weeklyDays: 5, daysSummary: ['L', 'M', 'M', 'J', 'V'], employees: 1, breaks: 1, type: 'Horario fijo', createdAt: '2024-01-25' },
  { id: 4, name: 'Horario Relats 1', weeklyHours: 40, weeklyDays: 5, daysSummary: ['L', 'M', 'M', 'J', 'V'], employees: 1, breaks: 0, type: 'Horario fijo', createdAt: '2023-11-28' },
]);

const employees = ref([
  { id: 1, name: 'Carlos Ruiz', dept: 'Ventas' },
  { id: 2, name: 'Elena Gómez', dept: 'Marketing' },
  { id: 3, name: 'Marcos López', dept: 'Ventas' },
  { id: 4, name: 'Ana Belén', dept: 'IT' },
  { id: 5, name: 'Laura García', dept: 'RRHH' }
]);

const filteredEmployees = computed(() => {
  if (selectedDept.value === 'Todos') return employees.value;
  return employees.value.filter(e => e.dept === selectedDept.value);
});

const schedule = ref<Record<number, Record<number, any[]>>>({});
const weeklySchedule = ref<Record<number, Record<number, any[]>>>({});

const initSchedule = () => {
  schedule.value = {};
  weeklySchedule.value = {};
  employees.value.forEach(emp => {
    schedule.value[emp.id] = {};
    weeklySchedule.value[emp.id] = {};
    for (let i = 1; i <= 31; i++) schedule.value[emp.id][i] = [];
    for (let i = 1; i <= 7; i++) weeklySchedule.value[emp.id][i] = [];
  });
};

watch([selectedMonth, selectedYear], initSchedule, { immediate: true });

const approveRequest = (id: number) => {
  const req = shiftRequests.value.find(r => r.id === id);
  if (req) {
    req.status = 'approved';
    const message = `${req.empFrom} ha conseguido cambiar su turno con ${req.empTo} con éxito.`;
    recentChanges.value.unshift(message);
    addNotification({
      title: 'Cambio de turno aprobado',
      description: message,
      date: 'Ahora',
      type: 'success'
    });
  }
};

const denyRequest = (id: number) => {
  const req = shiftRequests.value.find(r => r.id === id);
  if (req) req.status = 'denied';
};

const shifts = ref([
  { id: 'm', name: 'Mañana', color: 'bg-indigo-100 text-indigo-700', start: 8, end: 16, hours: '08:00 - 16:00' },
  { id: 't', name: 'Tarde', color: 'bg-amber-100 text-amber-700', start: 16, end: 24, hours: '16:00 - 00:00' },
  { id: 'n', name: 'Noche', color: 'bg-slate-700 text-white', start: 0, end: 8, hours: '00:00 - 08:00' },
  { id: 'p', name: 'Pausa', color: 'bg-emerald-50 text-emerald-600 border border-emerald-100', start: 0, end: 0, hours: 'Descanso' },
  { id: 'd', name: 'Libre', color: 'bg-slate-100 text-slate-500', start: 0, end: 0, hours: 'Día libre' }
]);

const visibilityLayers = ref({
  conflicts: true,
  otherDepts: false,
  holidays: true
});

const shiftRequests = ref([
  { id: 1, empFrom: 'Carlos Ruiz', empTo: 'Elena Gómez', shiftFrom: 'Mañana', shiftTo: 'Tarde', status: 'pending' },
  { id: 2, empFrom: 'Marcos López', empTo: 'Carlos Ruiz', shiftFrom: 'Noche', shiftTo: 'Mañana', status: 'pending' }
]);

const recentChanges = ref<string[]>([]);

const cloneShift = (shift: any) => {
  return { ...shift, instanceId: `${shift.id}-${Math.random().toString(36).substr(2, 9)}` };
};

const publishSchedule = () => {
  // Simulate publishing: Create a new template from the current weekly plan
  const newId = jornadas.value.length + 1;
  const newJornada = {
    id: newId,
    name: `Plantilla Publicada Sem ${selectedWeek.value} - ${months[selectedMonth.value]}`,
    weeklyHours: 40,
    weeklyDays: 5,
    daysSummary: ['L', 'M', 'M', 'J', 'V'],
    employees: employees.value.length,
    breaks: 1,
    type: 'Horario fijo',
    createdAt: new Date().toISOString().split('T')[0]
  };
  
  jornadas.value.unshift(newJornada);
  
  // Sync the monthly schedule with the weekly one for the first 7 days (Demo purpose)
  employees.value.forEach(emp => {
    for (let day = 1; day <= 7; day++) {
      if (weeklySchedule.value[emp.id][day]) {
        schedule.value[emp.id][day] = [...weeklySchedule.value[emp.id][day]];
      }
    }
  });
  
  addNotification({
    title: 'Horario Publicado',
    description: `El horario de la Semana ${selectedWeek.value} ha sido publicado y guardado como plantilla.`,
    date: 'Ahora',
    type: 'success'
  });

  activeTab.value = 'turnos';
};

const hasConflict = (empId: number, day: number, shift: any, isWeekly = false) => {
  if (!shift) return false;
  const targetSchedule = isWeekly ? weeklySchedule.value : schedule.value;
  const prevShift = targetSchedule[empId]?.[day - 1]?.[0];
  if (prevShift) {
    const rest = (24 - prevShift.end) + shift.start;
    if (rest < 12) return true;
  }
  const nextShift = targetSchedule[empId]?.[day + 1]?.[0];
  if (nextShift) {
    const rest = (24 - shift.end) + nextShift.start;
    if (rest < 12) return true;
  }
  return false;
};

const toggleAllEmployees = (checked: boolean) => {
  selectedEmployees.value = checked ? employees.value.map(e => e.id) : [];
};
</script>

<template>
  <div class="p-6 space-y-6 max-w-[1600px] mx-auto">
    <!-- Header & Tabs -->
    <div class="flex items-center justify-between">
      <div class="flex flex-col">
        <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">
          Configuración de Horarios
        </h2>
        <div class="flex items-center gap-2 mt-1">
          <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vista de:</span>
          <select v-model="userRole" class="text-[10px] font-bold text-indigo-600 uppercase bg-transparent outline-none cursor-pointer">
            <option value="manager">Administrador</option>
            <option value="employee">Empleado</option>
          </select>
        </div>
      </div>
      <div class="flex bg-slate-100 p-1 rounded-xl shadow-inner">
        <button 
          v-if="userRole === 'manager'"
          @click="activeTab = 'planificador'" 
          :class="['px-4 py-2 rounded-lg text-sm font-semibold transition-all', activeTab === 'planificador' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700']"
        >
          Planificador
        </button>
        <button 
          @click="activeTab = 'turnos'" 
          :class="['px-4 py-2 rounded-lg text-sm font-semibold transition-all', activeTab === 'turnos' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700']"
        >
          Cuadrante
        </button>
        <button 
          @click="activeTab = 'horarios'" 
          :class="['px-4 py-2 rounded-lg text-sm font-semibold transition-all', activeTab === 'horarios' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700']"
        >
          Horarios Empleados
        </button>
        <button 
          @click="activeTab = 'plantillas'" 
          :class="['px-4 py-2 rounded-lg text-sm font-semibold transition-all', activeTab === 'plantillas' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700']"
        >
          Plantillas
        </button>
      </div>
    </div>

    <!-- Horarios Tab (Assigned Schedules) -->
    <div v-show="activeTab === 'horarios'" class="space-y-6">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-slate-700">Horarios Asignados</h3>
        <div class="flex gap-2">
          <div class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <Filter :size="14" class="text-slate-400" />
            <select v-model="selectedDept" class="text-sm font-bold text-slate-600 outline-none bg-transparent">
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/50">
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Empleado</th>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Departamento</th>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Horario Asignado</th>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Horas/Semana</th>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tipo</th>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Estado</th>
              <th v-if="userRole === 'manager'" class="p-4"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="emp in filteredEmployees" :key="emp.id" class="hover:bg-slate-50/50 transition-colors">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600">
                    {{ emp.name.charAt(0) }}
                  </div>
                  <span class="text-sm font-medium text-slate-700">{{ emp.name }}</span>
                </div>
              </td>
              <td class="p-4 text-sm text-slate-500">{{ emp.dept }}</td>
              <td class="p-4 text-sm text-slate-700 font-medium">
                {{ emp.id % 2 === 0 ? 'Oficinas - Horario Invierno' : 'Jornada 44 horas' }}
              </td>
              <td class="p-4 text-sm text-slate-500">
                {{ emp.id % 2 === 0 ? '41h' : '44h' }}
              </td>
              <td class="p-4 text-sm text-slate-500">
                {{ emp.id % 2 === 0 ? 'Flexible' : 'Fijo' }}
              </td>
              <td class="p-4">
                <span class="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold uppercase">Activo</span>
              </td>
              <td v-if="userRole === 'manager'" class="p-4 text-right">
                <button class="text-slate-400 hover:text-indigo-600">
                  <Plus :size="18" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Plantillas Tab (Templates) -->
    <div v-show="activeTab === 'plantillas'" class="space-y-6">
      <div v-if="userRole === 'manager'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Plantillas de Horario" variant="white">
          <p class="text-sm text-slate-500 mb-4">Define jornadas tipo (partida, continua, por turnos, etc.)</p>
          <button @click="showTemplateModal = true" class="w-full py-2 bg-indigo-50 text-indigo-600 rounded-lg font-semibold text-sm hover:bg-indigo-100">Gestionar Plantillas</button>
        </Card>
        <Card title="Asignación Individual" variant="white">
          <p class="text-sm text-slate-500 mb-4">Asigna un horario específico a un empleado</p>
          <button class="w-full py-2 bg-indigo-50 text-indigo-600 rounded-lg font-semibold text-sm hover:bg-indigo-100">Asignar Horario</button>
        </Card>
        <Card title="Asignación Masiva" variant="white">
          <p class="text-sm text-slate-500 mb-4">Asigna horarios a departamentos o grupos completos</p>
          <button @click="showMassAssignmentModal = true" class="w-full py-2 bg-indigo-50 text-indigo-600 rounded-lg font-semibold text-sm hover:bg-indigo-100">Asignar Masivamente</button>
        </Card>
      </div>

      <!-- Jornadas Table (Moved here as Templates) -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-slate-700">Listado de Plantillas</h3>
          <button v-if="userRole === 'manager'" class="px-6 py-2 bg-indigo-900 text-white rounded-xl text-sm font-bold hover:bg-indigo-950 transition-colors">
            Añadir jornada
          </button>
        </div>
        <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/50">
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nombre del horario</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Horas semanales</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Días semanales</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Resumen de las jornadas</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Empleados</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Descansos</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tipo</th>
                <th class="p-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Creado el</th>
                <th v-if="userRole === 'manager'" class="p-4"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="j in jornadas" :key="j.id" class="hover:bg-slate-50/50 transition-colors group">
                <td class="p-4 text-sm font-medium text-slate-700">{{ j.name }}</td>
                <td class="p-4 text-sm text-slate-500">{{ j.weeklyHours }} horas</td>
                <td class="p-4 text-sm text-slate-500">{{ j.weeklyDays }} días</td>
                <td class="p-4">
                  <div class="flex gap-1">
                    <span v-for="day in ['L', 'M', 'M', 'J', 'V', 'S', 'D']" :key="day" 
                      :class="['w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-bold', j.daysSummary.includes(day) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400']">
                      {{ day }}
                    </span>
                  </div>
                </td>
                <td class="p-4 text-sm text-slate-500 text-center">{{ j.employees }}</td>
                <td class="p-4 text-sm text-slate-500 text-center">{{ j.breaks }}</td>
                <td class="p-4 text-sm text-slate-500">{{ j.type }}</td>
                <td class="p-4 text-sm text-slate-500">{{ j.createdAt }}</td>
                <td v-if="userRole === 'manager'" class="p-4 text-right">
                  <button class="text-slate-400 hover:text-indigo-600">
                    <Plus :size="18" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Turnos Tab (Restored Monthly View + Marketplace) -->
    <div v-show="activeTab === 'turnos'" class="space-y-6">
      <div v-if="recentChanges.length > 0" class="space-y-2">
        <div v-for="(change, idx) in recentChanges" :key="idx" class="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center justify-between text-emerald-800 animate-in fade-in slide-in-from-top-2">
          <div class="flex items-center gap-3">
            <AlertCircle :size="20" />
            <span class="text-sm font-semibold">{{ change }}</span>
          </div>
          <button @click="recentChanges.splice(idx, 1)" class="text-emerald-400 hover:text-emerald-600">
            <Plus :size="16" class="rotate-45" />
          </button>
        </div>
      </div>
      
      <div class="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-center gap-3 text-indigo-800">
        <Clock :size="20" />
        <span class="text-sm font-semibold">Vista de Turnos Publicados: Aquí los empleados y jefes ven el cuadrante real.</span>
      </div>
      
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <h3 class="text-lg font-semibold text-slate-700">Cuadrante de Turnos</h3>
          <div class="flex bg-slate-100 p-1 rounded-lg">
            <button 
              @click="turnosViewMode = 'calendar'" 
              :class="['p-1.5 rounded-md transition-all', turnosViewMode === 'calendar' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400']"
            >
              <Calendar :size="18" />
            </button>
            <button 
              @click="turnosViewMode = 'list'" 
              :class="['p-1.5 rounded-md transition-all', turnosViewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400']"
            >
              <List :size="18" />
            </button>
          </div>
        </div>
        <div class="flex gap-2 items-center">
          <div class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <Filter :size="14" class="text-slate-400" />
            <span class="text-xs font-bold text-slate-400 uppercase">Dpto:</span>
            <select v-model="selectedDept" class="text-sm font-bold text-slate-600 outline-none bg-transparent">
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
          <div class="relative">
            <input type="text" placeholder="Buscar empleado..." class="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            <span class="absolute left-3 top-2.5 text-slate-400">🔍</span>
          </div>
          <select v-model="selectedMonth" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600">
            <option v-for="(m, i) in months" :key="m" :value="i">{{ m }} {{ selectedYear }}</option>
          </select>
          <button class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50">Exportar</button>
        </div>
      </div>

      <!-- Grid (Monthly Calendar View) -->
      <div v-if="turnosViewMode === 'calendar'" class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr>
              <th class="p-4 text-xs font-bold text-slate-400 uppercase border-b border-slate-100">Empleado</th>
              <th v-for="day in daysInMonth" :key="day" class="p-4 text-xs font-bold text-slate-400 uppercase border-b border-slate-100 text-center">{{ day }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in filteredEmployees" :key="emp.id">
              <td class="p-4 font-semibold text-slate-700 border-b border-slate-50">{{ emp.name }}</td>
              <td v-for="day in daysInMonth" :key="day" class="p-2 border-b border-slate-50 min-w-[80px]">
                <div 
                  v-for="element in schedule[emp.id][day]" 
                  :key="element.id"
                  :class="['p-2 rounded-lg text-[10px] font-bold text-center flex flex-col gap-0.5 shadow-sm', element.color]"
                >
                  <span class="truncate">{{ element.name }}</span>
                  <span class="opacity-75 text-[8px] whitespace-nowrap">{{ element.hours }}</span>
                </div>
                <div v-if="!schedule[emp.id][day].length" class="h-10 bg-slate-50/50 rounded-lg border border-dashed border-slate-100"></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Aesthetic List View (Weekly L-V) -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="emp in filteredEmployees" :key="emp.id" class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-all">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
              {{ emp.name.charAt(0) }}
            </div>
            <div>
              <h4 class="font-bold text-slate-900 leading-none">{{ emp.name }}</h4>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ emp.dept }}</span>
            </div>
          </div>
          <div class="space-y-3">
            <div v-for="(day, idx) in weekDays.slice(0, 5)" :key="day" class="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <span class="text-xs font-bold text-slate-500">{{ day }}</span>
              <div v-if="schedule[emp.id][idx + 1]?.length" class="flex gap-2">
                <span v-for="shift in schedule[emp.id][idx + 1]" :key="shift.id" :class="['px-3 py-1 rounded-lg text-[10px] font-bold flex flex-col items-center', shift.color]">
                  <span>{{ shift.name }}</span>
                  <span class="opacity-75 text-[8px]">{{ shift.hours }}</span>
                </span>
              </div>
              <span v-else class="text-[10px] font-bold text-slate-300 uppercase italic">Sin turno</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Marketplace -->
      <Card title="Marketplace de Cambios" variant="white">
        <div class="space-y-3">
          <div v-for="req in shiftRequests" :key="req.id" class="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <RefreshCw :size="20" class="text-indigo-500" />
            <div class="flex-1">
              <p class="text-sm font-semibold text-slate-700">{{ req.empFrom }} solicita cambiar turno de {{ req.shiftFrom }} con {{ req.empTo }} ({{ req.shiftTo }})</p>
            </div>
            <div v-if="req.status === 'pending'" class="flex gap-2">
              <button @click="approveRequest(req.id)" class="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-200">Aprobar</button>
              <button @click="denyRequest(req.id)" class="px-3 py-1 bg-rose-100 text-rose-700 rounded-lg text-xs font-bold hover:bg-rose-200">Denegar</button>
            </div>
            <span v-else :class="['px-3 py-1 rounded-lg text-xs font-bold', req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700']">
              {{ req.status === 'approved' ? 'Aprobado' : 'Denegado' }}
            </span>
          </div>
        </div>
      </Card>
    </div>

    <!-- Planificador Semanal Tab (Creation View) -->
    <div v-show="activeTab === 'planificador'" class="space-y-6">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-slate-700">Planificador de Horarios</h3>
          <p class="text-xs text-slate-500">Diseña el cuadrante semanal y publícalo como plantilla.</p>
        </div>
        <div class="flex gap-2 items-center">
          <div class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <Filter :size="14" class="text-slate-400" />
            <span class="text-xs font-bold text-slate-400 uppercase">Dpto:</span>
            <select v-model="selectedDept" class="text-sm font-bold text-slate-600 outline-none bg-transparent">
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <span class="text-xs font-bold text-slate-400 uppercase">Semana:</span>
            <select v-model="selectedWeek" class="text-sm font-bold text-slate-600 outline-none bg-transparent">
              <option :value="1">Semana 1</option>
              <option :value="2">Semana 2</option>
              <option :value="3">Semana 3</option>
              <option :value="4">Semana 4</option>
            </select>
          </div>
          <select v-model="selectedMonth" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600">
            <option v-for="(m, i) in months" :key="m" :value="i">{{ m }}</option>
          </select>
          <button @click="publishSchedule" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700">Publicar Horario</button>
        </div>
      </div>

      <!-- Creation Palette -->
      <div class="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-6 items-center">
        <div class="flex gap-4 items-center">
          <span class="text-sm font-bold text-slate-500">Piezas de Turno:</span>
          <draggable 
            :list="shifts" 
            :group="{ name: 'shifts', pull: 'clone', put: false }" 
            :clone="cloneShift"
            class="flex gap-2" 
            item-key="id"
          >
            <template #item="{ element }">
              <div :class="['px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-grab active:cursor-grabbing shadow-sm flex flex-col items-center', element.color]">
                <span>{{ element.name }}</span>
                <span class="opacity-75 text-[8px]">{{ element.hours }}</span>
              </div>
            </template>
          </draggable>
        </div>
        <div class="h-8 w-px bg-slate-100"></div>
        <div class="flex gap-4 items-center">
          <span class="text-sm font-bold text-slate-500">Visibilidad:</span>
          <label class="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
            <input type="checkbox" v-model="visibilityLayers.conflicts" class="rounded text-indigo-600" /> Conflictos
          </label>
        </div>
      </div>

      <!-- Weekly Grid -->
      <div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr>
              <th class="p-4 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-100 w-48">Empleado</th>
              <th v-for="day in weekDays" :key="day" class="p-4 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-100 text-center">
                {{ day }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in filteredEmployees" :key="emp.id">
              <td class="p-4 font-semibold text-slate-700 border-b border-slate-50">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                    {{ emp.name.charAt(0) }}
                  </div>
                  <div class="flex flex-col">
                    <span class="text-sm">{{ emp.name }}</span>
                    <span class="text-[10px] text-slate-400 font-normal">{{ emp.dept }}</span>
                  </div>
                </div>
              </td>
              <td v-for="dayIdx in 7" :key="dayIdx" class="p-2 border-b border-slate-50 min-w-[100px]">
                <draggable 
                  v-model="weeklySchedule[emp.id][dayIdx]" 
                  group="shifts" 
                  class="min-h-[60px] bg-slate-50/50 rounded-xl border border-dashed border-slate-200 flex flex-col gap-1 items-center justify-center p-1 transition-colors hover:bg-slate-50"
                  item-key="instanceId"
                >
                  <template #item="{ element }">
                    <div 
                      :class="['p-2 rounded-lg text-[10px] font-bold cursor-pointer w-full text-center shadow-sm flex flex-col gap-0.5', element.color, (visibilityLayers.conflicts && hasConflict(emp.id, dayIdx, element, true)) ? 'ring-2 ring-rose-500' : '']"
                      :title="`${element.name}: ${element.hours}`"
                    >
                      <span class="truncate">{{ element.name }}</span>
                      <span class="opacity-75 text-[8px] whitespace-nowrap">{{ element.hours }}</span>
                    </div>
                  </template>
                </draggable>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals -->
    <div v-if="showTemplateModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-2xl w-full max-w-lg shadow-2xl">
        <h3 class="text-lg font-bold mb-4">Seleccionar Plantilla</h3>
        <select v-model="selectedTemplate" class="w-full p-2 border rounded-lg mb-4">
          <option value="partida">Jornada Partida</option>
          <option value="continua">Jornada Continua</option>
        </select>
        <div class="flex justify-end gap-2">
          <button @click="showTemplateModal = false" class="px-4 py-2 bg-slate-100 rounded-lg">Cancelar</button>
          <button @click="showTemplateModal = false" class="px-4 py-2 bg-indigo-600 text-white rounded-lg">Aplicar</button>
        </div>
      </div>
    </div>

    <div v-if="showMassAssignmentModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm w-full max-w-lg">
        <h3 class="text-lg font-semibold text-slate-700 mb-4">Asignación Masiva</h3>
        <div class="flex items-center gap-2 mb-4">
          <input type="checkbox" @change="toggleAllEmployees(($event.target as HTMLInputElement).checked)" class="rounded text-indigo-600" />
          <span class="text-sm font-bold">Seleccionar todos</span>
        </div>
        <div class="space-y-2 max-h-60 overflow-y-auto">
          <label v-for="emp in employees" :key="emp.id" class="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
            <input type="checkbox" :value="emp.id" v-model="selectedEmployees" class="rounded text-indigo-600" />
            <span class="text-sm">{{ emp.name }} ({{ emp.dept }})</span>
          </label>
        </div>
        <button @click="showMassAssignmentModal = false" class="mt-4 w-full py-2 bg-indigo-600 text-white rounded-lg font-semibold text-sm">Asignar</button>
      </div>
    </div>
  </div>
</template>