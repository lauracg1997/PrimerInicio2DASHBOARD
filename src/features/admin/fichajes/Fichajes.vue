<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAppState } from '@/store/appState';
import Card from '@/components/common/Card.vue';
import Modal from '@/components/common/Modal.vue';
import TimelineVisual from '@/components/tiempo-presencia/TimelineVisual.vue';
import { 
  Calendar, Edit, ChevronRight, Save, Clock, 
  Search, Filter, Download, User, CheckCircle2, 
  AlertCircle, MoreVertical, ArrowUpDown, Coffee,
  MessageSquareWarning
} from 'lucide-vue-next';

const { state, updateTimeRecord, validateRecord } = useAppState();
const router = useRouter();

const isCalendarOpen = ref(false);
const isEditModalOpen = ref(false);
const isIncidenciaModalOpen = ref(false);
const selectedDate = ref('2026-03-24');
const searchQuery = ref('');
const selectedDepartment = ref('Todos');
const sortOption = ref('alpha-asc');
const filterIncidencias = ref(false);
const filterRetrasos = ref(false);
const filterPendientes = ref(false);
const currentMonthDays = Array.from({ length: 31 }, (_, i) => i + 1);

const editingRecord = ref<any>(null);
const incidenciaForm = ref({ reason: '', time: '' });

const departments = ['Todos', 'Desarrollo', 'Marketing', 'Ventas', 'Recursos Humanos', 'Diseño'];

const filteredRecords = computed(() => {
  let records = [...state.allUsersTimeRecords];
  
  if (searchQuery.value) {
    records = records.filter(r => 
      r.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
  }
  
  if (selectedDepartment.value !== 'Todos') {
    records = records.filter((r: any) => r.department === selectedDepartment.value || !r.department);
  }

  if (filterIncidencias.value) {
    records = records.filter(r => getStatus(r) === 'incidencia');
  }

  if (filterPendientes.value) {
    records = records.filter(r => getStatus(r) === 'pendiente');
  }

  // Sorting
  if (sortOption.value === 'alpha-asc') {
    records.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortOption.value === 'alpha-desc') {
    records.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortOption.value === 'overtime-desc') {
    records.sort((a, b) => (b.overtime || 0) - (a.overtime || 0));
  }
  
  return records;
});

const openEditModal = (record: any) => {
  editingRecord.value = JSON.parse(JSON.stringify(record)); // clone
  isEditModalOpen.value = true;
};

const saveEdit = () => {
  updateTimeRecord(editingRecord.value);
  isEditModalOpen.value = false;
};

const submitIncidencia = () => {
  // Logic to send message to manager
  alert(`Incidencia enviada al responsable: ${incidenciaForm.value.reason} a las ${incidenciaForm.value.time}`);
  isIncidenciaModalOpen.value = false;
  incidenciaForm.value = { reason: '', time: '' };
};

const formatHour = (decimalTime: number) => {
  const h = Math.floor(decimalTime);
  const m = Math.round((decimalTime - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const getTotalPause = (shifts: readonly any[]) => {
  const pauseShifts = shifts.filter(s => s.type === 'pause');
  const totalDecimal = pauseShifts.reduce((acc, curr) => acc + (curr.end - curr.start), 0);
  return formatHour(totalDecimal);
};

const getStatus = (record: any) => {
  return record.status || 'pendiente';
};
</script>

<template>
  <div class="p-8 space-y-8 max-w-[1600px] mx-auto pb-20">
    <!-- Header with Stats -->
    <div class="flex flex-col md:flex-row md:items-start justify-between gap-6">
      <div>
        <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Control de Asistencia</h2>
        <p class="text-slate-500 text-sm font-medium mt-1">Gestiona y valida los registros horarios de toda la plantilla</p>
        <div class="flex flex-wrap items-center gap-2 mt-3">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider border border-emerald-100">
            <CheckCircle2 :size="12" /> RDL 8/2019
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase tracking-wider border border-slate-200">
            Geolocalización
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase tracking-wider border border-slate-200">
            Multi-dispositivo
          </span>
        </div>
      </div>
      
      <div class="flex items-center gap-3">
        <button @click="isIncidenciaModalOpen = true" class="px-4 py-2 bg-rose-50 border border-rose-100 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-100 flex items-center gap-2 transition-all shadow-sm">
          <MessageSquareWarning :size="18" />
          Justificar Olvido
        </button>
        <button @click="isCalendarOpen = true" class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-all shadow-sm">
          <Calendar :size="18" class="text-sky-500" />
          {{ selectedDate }}
        </button>
        <button class="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-medium hover:bg-sky-600 transition-all shadow-sm flex items-center gap-2">
          <Download :size="18" />
          Exportar Informe
        </button>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Main Summary Card -->
      <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between relative overflow-hidden">
        <div class="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-20 -mt-20 opacity-50"></div>
        <div class="relative z-10">
          <h3 class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Estado de la Plantilla</h3>
          <p class="text-3xl font-semibold text-slate-800">42 <span class="text-lg text-slate-400 font-normal">/ 45 Presentes</span></p>
        </div>
        <div class="grid grid-cols-3 gap-6 mt-6 relative z-10">
           <div class="bg-slate-50 p-4 rounded-lg border border-slate-100">
             <p class="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Horas Hoy</p>
             <p class="text-xl font-semibold text-slate-700">324.5h</p>
           </div>
           <div class="bg-slate-50 p-4 rounded-lg border border-slate-100">
             <p class="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">En Teletrabajo</p>
             <p class="text-xl font-semibold text-sky-600">12</p>
           </div>
           <div class="bg-slate-50 p-4 rounded-lg border border-slate-100">
             <p class="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Ausencias</p>
             <p class="text-xl font-semibold text-slate-700">3</p>
           </div>
        </div>
      </div>

      <!-- Alerts/Pending Card -->
      <div class="bg-sky-50 p-6 rounded-xl shadow-sm border border-sky-100 flex flex-col justify-between relative overflow-hidden">
        <div class="absolute top-0 right-0 w-40 h-40 bg-sky-100 rounded-full -mr-12 -mt-12 opacity-50"></div>
        <div class="relative z-10">
          <h3 class="text-xs font-semibold text-sky-700 uppercase tracking-wider mb-1">Atención Requerida</h3>
          <p class="text-4xl font-semibold text-sky-900">11</p>
        </div>
        <div class="space-y-3 mt-6 relative z-10">
          <button @click="router.push('/incidencias')" class="w-full flex items-center justify-between bg-white p-3 rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all text-left">
            <span class="text-xs font-medium text-slate-600 uppercase tracking-wider">Pendientes de Validar</span>
            <span class="text-base font-semibold text-amber-500">8</span>
          </button>
          <button @click="router.push('/incidencias')" class="w-full flex items-center justify-between bg-white p-3 rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all text-left">
            <span class="text-xs font-medium text-slate-600 uppercase tracking-wider">Incidencias</span>
            <span class="text-base font-semibold text-rose-500">3</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Content List -->
    <div class="space-y-6">
      <!-- Filters -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="relative flex-1 max-w-md group">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-500 transition-colors" :size="18" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Buscar por nombre de empleado..." 
            class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all shadow-sm"
          />
        </div>
        <div class="flex items-center gap-3">
          <!-- Department Filter -->
          <div class="relative">
            <select 
              v-model="selectedDepartment"
              class="appearance-none bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-2.5 text-sm font-medium text-slate-600 outline-none cursor-pointer hover:border-sky-200 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all shadow-sm"
            >
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
            <ChevronRight :size="14" class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" />
          </div>

          <!-- Sort & Filter Dropdown -->
          <div class="relative group/sort">
            <button class="flex items-center gap-2 px-4 py-2.5 bg-white text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-all border border-slate-200 hover:border-sky-200 shadow-sm text-sm font-medium">
              <Filter :size="16" />
              <span>Ordenar y Filtrar</span>
              <ChevronRight :size="14" class="rotate-90 text-slate-400 group-hover/sort:text-sky-500 transition-colors" />
            </button>
            
            <!-- Dropdown Menu -->
            <div class="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 opacity-0 invisible group-hover/sort:opacity-100 group-hover/sort:visible transition-all z-50">
              <div class="p-3">
                <h4 class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Ordenar por</h4>
                <div class="space-y-1 mb-4">
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="radio" v-model="sortOption" value="alpha-asc" name="sort" class="text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Alfabéticamente (A-Z)</span>
                  </label>
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="radio" v-model="sortOption" value="alpha-desc" name="sort" class="text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Alfabéticamente (Z-A)</span>
                  </label>
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="radio" v-model="sortOption" value="overtime-desc" name="sort" class="text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Mayor saldo de horas</span>
                  </label>
                </div>

                <h4 class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Filtrar por</h4>
                <div class="space-y-1">
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="checkbox" v-model="filterIncidencias" class="rounded text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Con Incidencias</span>
                  </label>
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="checkbox" v-model="filterRetrasos" class="rounded text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Con Retrasos</span>
                  </label>
                  <label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer">
                    <input type="checkbox" v-model="filterPendientes" class="rounded text-sky-500 focus:ring-sky-500" />
                    <span class="text-xs font-medium text-slate-700">Pendientes de Validar</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Employee Table -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <div class="min-w-[1100px]">
          <!-- Table Header -->
          <div class="grid grid-cols-[220px_1fr_80px_80px_100px_60px] gap-4 p-4 border-b border-slate-200 bg-slate-50 items-end">
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Empleado</div>
            
            <!-- Timeline Header -->
            <div class="relative w-full h-full flex flex-col justify-end">
              <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 text-center">Timeline de Jornada</div>
              <div class="flex justify-between text-[10px] font-medium text-slate-400 px-1 relative">
                <span class="absolute left-0 -translate-x-1/2">00:00</span>
                <span class="absolute left-1/4 -translate-x-1/2">06:00</span>
                <span class="absolute left-2/4 -translate-x-1/2">12:00</span>
                <span class="absolute left-3/4 -translate-x-1/2">18:00</span>
                <span class="absolute right-0 translate-x-1/2">24:00</span>
              </div>
            </div>

            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Saldo</div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Pausas</div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Estado</div>
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center"></div>
          </div>
          
          <!-- Table Body -->
          <div class="divide-y divide-slate-100">
            <div v-for="record in filteredRecords" :key="record.id" class="grid grid-cols-[220px_1fr_80px_80px_100px_60px] gap-4 p-4 items-center hover:bg-slate-50/50 transition-colors group">
              
              <!-- Employee Info -->
              <div class="flex items-center gap-3">
                <div class="relative">
                  <img :src="record.avatar" :alt="record.name" class="w-10 h-10 rounded-full border border-slate-200 object-cover shadow-sm" />
                  <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <div>
                  <p class="font-semibold text-slate-800 text-sm">{{ record.name }}</p>
                  <p class="text-[11px] text-slate-500 font-medium uppercase tracking-wider mt-0.5">ID: EMP-{{ record.id }}</p>
                </div>
              </div>

              <!-- Timeline Chart -->
              <div class="w-full relative mt-4 mb-2">
                <TimelineVisual :shifts="record.shifts" :hideLabels="true" />
              </div>

              <!-- Saldo -->
              <div class="flex justify-center">
                <span class="font-semibold text-sm font-mono" :class="(record.overtime || 0) > 0 ? 'text-sky-600' : (record.overtime || 0) < 0 ? 'text-rose-500' : 'text-slate-500'">
                  {{ (record.overtime || 0) > 0 ? '+' : '' }}{{ record.overtime || 0 }}h
                </span>
              </div>

              <!-- Pausas -->
              <div class="flex justify-center">
                <div class="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-md border border-slate-200">
                  <Coffee :size="12" class="text-slate-500" />
                  <span class="font-medium text-[11px] text-slate-700 font-mono">{{ getTotalPause(record.shifts) }}h</span>
                </div>
              </div>

              <!-- Estado -->
              <div class="flex justify-center">
                <span :class="[
                  'px-2 py-1 rounded-md text-[10px] font-medium uppercase tracking-wider inline-flex items-center gap-1',
                  getStatus(record) === 'validado' ? 'bg-emerald-100 text-emerald-700' : 
                  getStatus(record) === 'pendiente' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                ]">
                  <CheckCircle2 v-if="getStatus(record) === 'validado'" :size="12" />
                  <Clock v-else-if="getStatus(record) === 'pendiente'" :size="12" />
                  <AlertCircle v-else :size="12" />
                  {{ getStatus(record) }}
                </span>
              </div>

              <!-- Actions (Dropdown) -->
              <div class="flex justify-end relative">
                <button class="p-2 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors">
                  <MoreVertical :size="18" />
                </button>
                <!-- Dropdown Menu (Hidden by default, shown on hover for demo) -->
                <div class="absolute right-8 top-0 w-48 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div class="p-1">
                    <button class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md flex items-center gap-2">
                      <User :size="14" class="text-slate-400" /> Ver Perfil
                    </button>
                    <button class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md flex items-center gap-2">
                      <Calendar :size="14" class="text-slate-400" /> Ver Horarios
                    </button>
                    <button class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md flex items-center gap-2">
                      <Clock :size="14" class="text-slate-400" /> Saldo de Horas
                    </button>
                    <div class="h-px bg-slate-100 my-1"></div>
                    <button @click="openEditModal(record)" class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md flex items-center gap-2">
                      <Edit :size="14" class="text-slate-400" /> Editar Fichaje
                    </button>
                    <button v-if="getStatus(record) !== 'validado'" @click="validateRecord(record.id, 'validado')" class="w-full text-left px-3 py-2 text-xs font-medium text-emerald-600 hover:bg-emerald-50 rounded-md flex items-center gap-2">
                      <CheckCircle2 :size="14" /> Validar Fichaje
                    </button>
                    <button v-if="getStatus(record) !== 'incidencia'" @click="validateRecord(record.id, 'incidencia')" class="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md flex items-center gap-2">
                      <AlertCircle :size="14" /> Marcar Incidencia
                    </button>
                    <button @click="openEditModal(record)" class="w-full text-left px-3 py-2 text-xs font-medium text-sky-600 hover:bg-sky-50 rounded-md flex items-center gap-2">
                      <Edit :size="14" /> Editar Fichaje
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-xs font-medium text-slate-500 uppercase tracking-wider">Mostrando {{ filteredRecords.length }} empleados de la plantilla</p>
        <div class="flex gap-3">
          <button class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-400 cursor-not-allowed uppercase tracking-wider">Anterior</button>
          <button class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all uppercase tracking-wider shadow-sm">Siguiente</button>
        </div>
      </div>
    </div>

    <!-- Modal Calendario -->
    <Modal :show="isCalendarOpen" title="Seleccionar Fecha de Revisión" @close="isCalendarOpen = false">
      <div class="space-y-6">
        <div class="flex items-center justify-between bg-sky-50 p-4 rounded-xl border border-sky-100">
          <div class="flex items-center gap-4">
            <div class="p-3 bg-white rounded-lg shadow-sm">
              <Calendar class="text-sky-600" :size="24" />
            </div>
            <div>
              <span class="block font-semibold text-slate-900 text-lg tracking-tight">Marzo 2026</span>
              <span class="text-xs font-medium text-sky-700 uppercase tracking-wider">Selecciona un día para ver registros</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="p-2 bg-white rounded-lg shadow-sm hover:bg-sky-100 transition-colors"><ChevronRight class="rotate-180 text-sky-600" :size="20" /></button>
            <button class="p-2 bg-white rounded-lg shadow-sm hover:bg-sky-100 transition-colors"><ChevronRight class="text-sky-600" :size="20" /></button>
          </div>
        </div>

        <div class="grid grid-cols-7 gap-2">
          <div v-for="d in ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']" :key="d" class="text-xs font-medium text-slate-500 text-center uppercase tracking-wider">{{ d }}</div>
          <div 
            v-for="day in currentMonthDays" 
            :key="day" 
            @click="isCalendarOpen = false"
            :class="[
              'aspect-square flex flex-col items-center justify-center rounded-lg border transition-all cursor-pointer p-1 group',
              day === 24 ? 'bg-sky-500 border-sky-500 text-white shadow-md shadow-sky-100' : 'bg-white border-slate-100 text-slate-600 hover:border-sky-200 hover:bg-sky-50'
            ]"
          >
            <span class="text-sm font-semibold">{{ day }}</span>
            <div v-if="day < 24" class="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1"></div>
          </div>
        </div>
      </div>
    </Modal>

    <!-- Modal Modificar Fichaje -->
    <Modal :show="isEditModalOpen" title="Ajuste Administrativo de Fichaje" @close="isEditModalOpen = false">
      <div v-if="editingRecord" class="space-y-6">
        <div class="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div class="relative">
            <img :src="editingRecord.avatar" class="w-16 h-16 rounded-full border-2 border-white shadow-sm object-cover" />
            <div class="absolute -bottom-1 -right-1 p-1 bg-sky-500 rounded-full text-white border-2 border-white">
              <User :size="12" />
            </div>
          </div>
          <div>
            <h4 class="font-semibold text-slate-900 text-lg tracking-tight">{{ editingRecord.name }}</h4>
            <div class="flex items-center gap-2 mt-1">
              <Calendar class="text-sky-500" :size="14" />
              <p class="text-xs font-medium text-slate-500 uppercase tracking-wider">24 Mar 2026 • Martes</p>
            </div>
          </div>
        </div>

        <div class="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
          <div v-for="(shift, index) in editingRecord.shifts" :key="index" class="p-4 border border-slate-200 rounded-xl space-y-4 relative group hover:border-sky-200 transition-all bg-white">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium uppercase tracking-wider px-2.5 py-1 rounded-md" :class="shift.type === 'work' ? 'text-sky-700 bg-sky-50' : 'text-slate-600 bg-slate-100'">
                {{ shift.type === 'work' ? 'Turno de Trabajo' : 'Pausa' }}
              </span>
              <button @click="editingRecord.shifts.splice(index, 1)" class="text-xs font-medium text-rose-500 hover:bg-rose-50 px-2 py-1 rounded-md uppercase tracking-wider transition-colors">Eliminar</button>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1">Hora Inicio</label>
                <input type="number" step="0.5" v-model="shift.start" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all" />
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1">Hora Fin</label>
                <input type="number" step="0.5" v-model="shift.end" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all" />
              </div>
            </div>
          </div>
          
          <button @click="editingRecord.shifts.push({ id: Date.now(), start: 12, end: 13, type: 'work' })" class="w-full py-4 border-2 border-dashed border-slate-200 text-slate-500 rounded-xl text-xs font-semibold hover:border-sky-300 hover:text-sky-600 hover:bg-sky-50/50 transition-all uppercase tracking-wider">
            + Añadir Registro Manual
          </button>
        </div>

        <div class="pt-4 flex gap-3">
          <button @click="isEditModalOpen = false" class="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all uppercase tracking-wider">
            Descartar
          </button>
          <button @click="saveEdit" class="flex-[2] py-3 bg-sky-500 text-white rounded-xl font-semibold text-sm shadow-md shadow-sky-100 hover:bg-sky-600 transition-all flex items-center justify-center gap-2 uppercase tracking-wider">
            <Save :size="18" />
            APLICAR CAMBIOS
          </button>
        </div>
      </div>
    </Modal>

    <!-- Modal Justificar Olvido (Incidencia) -->
    <Modal :show="isIncidenciaModalOpen" title="Justificar Olvido o Retraso" @close="isIncidenciaModalOpen = false">
      <div class="space-y-6">
        <div class="bg-rose-50 p-4 rounded-xl border border-rose-100 flex gap-3 items-start">
          <AlertCircle class="text-rose-500 shrink-0 mt-0.5" :size="20" />
          <p class="text-sm text-rose-700 font-medium leading-relaxed">
            Se permite un margen de cortesía de 10 minutos. Si has olvidado fichar o has tenido un retraso mayor, envía una justificación a tu responsable.
          </p>
        </div>

        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1">Hora Real de Entrada/Salida</label>
            <input 
              v-model="incidenciaForm.time"
              type="time" 
              class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all"
            />
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1">Motivo / Justificación</label>
            <textarea 
              v-model="incidenciaForm.reason"
              rows="4"
              placeholder="Ej: Me dejé el portátil en casa y tuve que volver..."
              class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-300 transition-all resize-none"
            ></textarea>
          </div>
        </div>

        <div class="pt-4 flex gap-3">
          <button @click="isIncidenciaModalOpen = false" class="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-all uppercase tracking-wider">
            Cancelar
          </button>
          <button @click="submitIncidencia" class="flex-[2] py-3 bg-rose-500 text-white rounded-xl font-semibold text-sm shadow-md shadow-rose-100 hover:bg-rose-600 transition-all flex items-center justify-center gap-2 uppercase tracking-wider" :disabled="!incidenciaForm.reason || !incidenciaForm.time" :class="{'opacity-50 cursor-not-allowed': !incidenciaForm.reason || !incidenciaForm.time}">
            Enviar al Responsable
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>
