<script setup lang="ts">
import { ref, computed } from 'vue';
import { Zap, Plus, Clock, CheckCircle, AlertTriangle, Calendar, Users, Search, ChevronDown, Edit, Trash2 } from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
import Modal from '@/components/common/Modal.vue';
import { useAppState, UserRole } from '@/store/appState';

const { state } = useAppState();
const activeTab = ref('mis-tareas');
const statusFilter = ref('Todas');
const isCreateModalOpen = ref(false);
const isEditModalOpen = ref(false);
const searchQuery = ref('');
const selectedDept = ref('Todos');
const departments = ['Todos', 'IT', 'RRHH', 'Ventas', 'Marketing', 'Operaciones'];

const isAdminOrHR = computed(() => [UserRole.ADMIN, UserRole.HR].includes(state.currentRole));

interface Task {
  id: number;
  title: string;
  collaborators: string;
  startDate: string;
  endDate: string;
  status: string;
  assignee?: string;
  dept?: string;
}

const tasks = ref<Task[]>([
  { id: 1, title: 'Revisión de Q1', collaborators: 'Juan, Ana', startDate: '2026-03-25', endDate: '2026-03-30', status: 'Pendiente', assignee: 'Yo', dept: 'IT' },
  { id: 2, title: 'Informe Anual', collaborators: 'Pedro', startDate: '2026-04-01', endDate: '2026-04-05', status: 'Realizada', assignee: 'Yo', dept: 'IT' },
  { id: 3, title: 'Actualización de Perfil', collaborators: 'Ana', startDate: '2026-04-10', endDate: '2026-04-12', status: 'Sin hacer', assignee: 'Yo', dept: 'IT' },
  { id: 4, title: 'Revisar nóminas', collaborators: '', startDate: '2026-03-26', endDate: '2026-03-28', status: 'Pendiente', assignee: 'Carlos Ruiz', dept: 'RRHH' },
]);

const filteredTasks = computed(() => {
  let baseTasks = tasks.value;
  
  if (activeTab.value === 'mis-tareas') {
    baseTasks = baseTasks.filter(t => t.assignee === 'Yo');
  } else {
    baseTasks = baseTasks.filter(t => t.assignee !== 'Yo');
  }

  if (statusFilter.value !== 'Todas') {
    baseTasks = baseTasks.filter(t => t.status === statusFilter.value);
  }

  return baseTasks.filter(t => {
    const searchLower = searchQuery.value.toLowerCase();
    const matchesSearch = t.title.toLowerCase().includes(searchLower) || 
                         (t.assignee && t.assignee.toLowerCase().includes(searchLower)) ||
                         (t.collaborators && t.collaborators.toLowerCase().includes(searchLower)) ||
                         t.status.toLowerCase().includes(searchLower);
    const matchesDept = selectedDept.value === 'Todos' || t.dept === selectedDept.value;
    return matchesSearch && matchesDept;
  });
});

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Pendiente': return 'bg-yellow-100 text-yellow-800';
    case 'Realizada': return 'bg-green-100 text-green-800';
    case 'Sin hacer': return 'bg-red-100 text-red-800';
    default: return 'bg-slate-100 text-slate-800';
  }
};

const newTask = ref({ title: '', collaborators: [] as string[], startDate: '', endDate: '', assignee: 'Yo', dept: 'IT' });
const editingTask = ref<any>(null);

const employees = [
  { id: 'Yo', name: 'Yo (Mis tareas)' },
  { id: 'Carlos Ruiz', name: 'Carlos Ruiz' },
  { id: 'Elena Gómez', name: 'Elena Gómez' },
  { id: 'Marcos Sanz', name: 'Marcos Sanz' },
];

const collaboratorOptions = [
  'Carlos Ruiz',
  'Elena Gómez',
  'Marcos Sanz',
  'Ana García',
  'Juan Pérez',
  'Lucía Fernández'
];

const createTask = () => {
  tasks.value.push({
    id: Date.now(),
    ...newTask.value,
    collaborators: newTask.value.collaborators.join(', '),
    status: 'Pendiente'
  });
  isCreateModalOpen.value = false;
  newTask.value = { title: '', collaborators: [], startDate: '', endDate: '', assignee: 'Yo', dept: 'IT' };
};

const openEditModal = (task: Task) => {
  editingTask.value = { 
    ...task,
    collaborators: task.collaborators ? task.collaborators.split(', ').filter(c => c) : []
  };
  isEditModalOpen.value = true;
};

const updateTask = () => {
  if (!editingTask.value) return;
  const index = tasks.value.findIndex(t => t.id === editingTask.value?.id);
  if (index !== -1) {
    tasks.value[index] = { 
      ...editingTask.value,
      collaborators: editingTask.value.collaborators.join(', ')
    };
  }
  isEditModalOpen.value = false;
  editingTask.value = null;
};

const deleteTask = (id: number) => {
  if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
    tasks.value = tasks.value.filter(t => t.id !== id);
  }
};
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-slate-800">Centro de Tareas</h2>
      <button @click="isCreateModalOpen = true" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm shadow-indigo-200">
        <Plus :size="16" />
        Crear tarea
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-4 border-b border-slate-200">
      <button @click="activeTab = 'mis-tareas'" :class="{'border-b-2 border-indigo-600 text-indigo-600': activeTab === 'mis-tareas'}" class="pb-2 text-sm font-bold text-slate-500 transition-colors">Mis tareas</button>
      <button v-if="isAdminOrHR" @click="activeTab = 'equipo'" :class="{'border-b-2 border-indigo-600 text-indigo-600': activeTab === 'equipo'}" class="pb-2 text-sm font-bold text-slate-500 transition-colors">Tareas de equipo</button>
      
      <div class="h-4 w-px bg-slate-200 mx-2 hidden md:block"></div>
      <div class="flex gap-2 pb-2">
        <button 
          v-for="status in ['Todas', 'Pendiente', 'Realizada', 'Sin hacer']" 
          :key="status"
          @click="statusFilter = status"
          :class="[
            'px-3 py-1 rounded-full text-xs font-bold transition-all',
            statusFilter === status ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
          ]"
        >
          {{ status === 'Pendiente' ? 'Pendientes' : status === 'Realizada' ? 'Aprobadas' : status === 'Sin hacer' ? 'Rechazadas' : status }}
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div v-if="isAdminOrHR || activeTab === 'mis-tareas'" class="flex flex-col md:flex-row gap-4">
      <div class="relative flex-1 group">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" :size="18" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Buscar por tema o empleado..." 
          class="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm"
        />
      </div>
      <div v-if="isAdminOrHR" class="w-full md:w-56 relative">
        <select 
          v-model="selectedDept"
          class="w-full appearance-none px-5 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm pr-10"
        >
          <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
        </select>
        <ChevronDown :size="16" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>
    </div>

    <Card :title="activeTab === 'mis-tareas' ? 'Mis Tareas' : 'Tareas de mi equipo'">
      <!-- Desktop Table -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-sm text-left text-slate-600">
          <thead class="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4">Tema</th>
              <th v-if="activeTab === 'equipo'" class="px-6 py-4">Asignado a</th>
              <th class="px-6 py-4">Colaboradores</th>
              <th class="px-6 py-4">Inicio</th>
              <th class="px-6 py-4">Fin</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="task in filteredTasks" :key="task.id" class="bg-white hover:bg-slate-50 transition-colors group">
              <td class="px-6 py-4 font-bold text-slate-900">{{ task.title }}</td>
              <td v-if="activeTab === 'equipo'" class="px-6 py-4 font-medium">{{ task.assignee }}</td>
              <td class="px-6 py-4 text-slate-500">{{ task.collaborators || '-' }}</td>
              <td class="px-6 py-4">{{ task.startDate }}</td>
              <td class="px-6 py-4">{{ task.endDate }}</td>
              <td class="px-6 py-4">
                <span :class="['px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest', getStatusClass(task.status)]">
                  {{ task.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button @click="openEditModal(task)" class="p-1.5 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Editar">
                    <Edit :size="18" />
                  </button>
                  <button @click="deleteTask(task.id)" class="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors" title="Eliminar">
                    <Trash2 :size="18" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Stack View -->
      <div class="md:hidden space-y-4">
        <div v-for="task in filteredTasks" :key="task.id" class="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
          <div class="flex justify-between items-start">
            <h4 class="font-bold text-slate-900">{{ task.title }}</h4>
            <span :class="['px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-widest', getStatusClass(task.status)]">
              {{ task.status }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            <div v-if="activeTab === 'equipo'">
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Asignado a</p>
              <p class="text-slate-700 font-medium">{{ task.assignee }}</p>
            </div>
            <div>
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Colaboradores</p>
              <p class="text-slate-700 font-medium">{{ task.collaborators || '-' }}</p>
            </div>
            <div>
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Inicio</p>
              <p class="text-slate-700 font-medium">{{ task.startDate }}</p>
            </div>
            <div>
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Fin</p>
              <p class="text-slate-700 font-medium">{{ task.endDate }}</p>
            </div>
          </div>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/50">
            <button @click="openEditModal(task)" class="p-2 text-slate-400 hover:text-indigo-600">
              <Edit :size="16" />
            </button>
            <button @click="deleteTask(task.id)" class="p-2 text-slate-400 hover:text-rose-600">
              <Trash2 :size="16" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="filteredTasks.length === 0" class="p-8 text-center text-slate-500 text-sm">
        No hay tareas en esta vista.
      </div>
    </Card>

    <Modal :show="isEditModalOpen" title="Editar Tarea" @close="isEditModalOpen = false">
      <form v-if="editingTask" @submit.prevent="updateTask" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Tema de la tarea</label>
          <input v-model="editingTask.title" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        
        <div v-if="isAdminOrHR" class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Asignar a</label>
          <select v-model="editingTask.assignee" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option v-for="emp in employees" :key="emp.id" :value="emp.id">{{ emp.name }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Colaboradores</label>
          <div class="grid grid-cols-2 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl max-h-32 overflow-y-auto">
            <label v-for="collab in collaboratorOptions" :key="collab" class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer hover:text-indigo-600">
              <input type="checkbox" :value="collab" v-model="editingTask.collaborators" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
              {{ collab }}
            </label>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Fecha Inicio</label>
            <input v-model="editingTask.startDate" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Fecha Fin</label>
            <input v-model="editingTask.endDate" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Estado</label>
          <select v-model="editingTask.status" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Pendiente</option>
            <option>Realizada</option>
            <option>Sin hacer</option>
          </select>
        </div>
        
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
            Guardar Cambios
          </button>
        </div>
      </form>
    </Modal>

    <Modal :show="isCreateModalOpen" title="Crear Nueva Tarea" @close="isCreateModalOpen = false">
      <form @submit.prevent="createTask" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Tema de la tarea</label>
          <input v-model="newTask.title" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ej. Revisión trimestral" />
        </div>
        
        <div v-if="isAdminOrHR" class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Asignar a</label>
          <select v-model="newTask.assignee" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option v-for="emp in employees" :key="emp.id" :value="emp.id">{{ emp.name }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Colaboradores</label>
          <div class="grid grid-cols-2 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl max-h-32 overflow-y-auto">
            <label v-for="collab in collaboratorOptions" :key="collab" class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer hover:text-indigo-600">
              <input type="checkbox" :value="collab" v-model="newTask.collaborators" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
              {{ collab }}
            </label>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Fecha Inicio</label>
            <input v-model="newTask.startDate" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Fecha Fin</label>
            <input v-model="newTask.endDate" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
            Crear Tarea
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
