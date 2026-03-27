<script setup lang="ts">
import { ref, computed } from 'vue';
import { FileText, Plus, Clock, CheckCircle, XCircle, AlertCircle, RefreshCw, ChevronDown, Send, Search, Edit, Trash2 } from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
import Modal from '@/components/common/Modal.vue';
import { useAppState, UserRole } from '@/store/appState';

const { state } = useAppState();
const activeTab = ref('mis-solicitudes');
const statusFilter = ref('Todas');
const searchQuery = ref('');
const selectedDept = ref('Todos');
const dateFilter = ref('');
const departments = ['Todos', 'IT', 'RRHH', 'Ventas', 'Marketing', 'Operaciones'];

const isAdminOrHR = computed(() => [UserRole.ADMIN, UserRole.HR].includes(state.currentRole));

// Mock data
const requests = ref([
  { id: 1, type: 'Vacaciones', status: 'En proceso', date: '2026-03-20', assignee: 'Juan Pérez', dept: 'IT', reason: 'Vacaciones de verano', daysUntilRenew: 5, direction: 'inbound' },
  { id: 2, type: 'Formación', status: 'Aprobada', date: '2026-03-15', assignee: 'María García', dept: 'RRHH', reason: 'Curso de Vue', daysUntilRenew: 12, direction: 'inbound' },
  { id: 3, type: 'Documentación', status: 'En proceso', date: '2026-03-22', assignee: 'Carlos Ruiz', dept: 'Ventas', reason: 'Subir DNI actualizado', daysUntilRenew: 2, direction: 'outbound' },
]);

const filteredRequests = computed(() => {
  let baseRequests = requests.value;
  
  if (activeTab.value === 'mis-solicitudes') {
    baseRequests = baseRequests.filter(r => r.direction === 'inbound' || !isAdminOrHR.value);
  } else {
    baseRequests = baseRequests.filter(r => r.direction === 'inbound'); // Solicitudes de empleados hacia RRHH
  }

  if (statusFilter.value !== 'Todas') {
    baseRequests = baseRequests.filter(r => r.status === statusFilter.value);
  }

  return baseRequests.filter(r => {
    const searchLower = searchQuery.value.toLowerCase();
    const matchesSearch = r.type.toLowerCase().includes(searchLower) || 
                         r.assignee.toLowerCase().includes(searchLower) ||
                         r.reason.toLowerCase().includes(searchLower) ||
                         r.status.toLowerCase().includes(searchLower) ||
                         r.dept.toLowerCase().includes(searchLower);
    const matchesDept = selectedDept.value === 'Todos' || r.dept === selectedDept.value;
    const matchesDate = !dateFilter.value || r.date === dateFilter.value;
    return matchesSearch && matchesDept && matchesDate;
  });
});

const isNewRequestModalOpen = ref(false);
const isUserRequestModalOpen = ref(false);
const isEditRequestModalOpen = ref(false);

const newRequest = ref({
  employeeId: '',
  type: 'Documentación',
  description: ''
});

const userRequest = ref({
  type: 'Vacaciones',
  reason: '',
  date: new Date().toISOString().split('T')[0]
});

const editingRequest = ref<any>(null);

const employees = [
  { id: 1, name: 'Carlos Ruiz' },
  { id: 2, name: 'Elena Gómez' },
  { id: 3, name: 'Marcos Sanz' },
  { id: 4, name: 'Ana Belén' }
];

const openEditModal = (req: any) => {
  editingRequest.value = { ...req };
  isEditRequestModalOpen.value = true;
};

const handleCreateRequest = () => {
  const emp = employees.find(e => e.id === Number(newRequest.value.employeeId));
  requests.value.push({
    id: Date.now(),
    type: newRequest.value.type,
    status: 'En proceso',
    date: new Date().toISOString().split('T')[0],
    assignee: emp ? emp.name : 'Empleado',
    dept: 'IT', // Default or could be dynamic
    reason: newRequest.value.description,
    daysUntilRenew: 7,
    direction: 'outbound'
  });
  isNewRequestModalOpen.value = false;
  newRequest.value = { employeeId: '', type: 'Documentación', description: '' };
};

const handleUserRequest = () => {
  requests.value.push({
    id: Date.now(),
    type: userRequest.value.type,
    status: 'En proceso',
    date: userRequest.value.date,
    assignee: 'Yo',
    dept: 'IT',
    reason: userRequest.value.reason,
    daysUntilRenew: 0,
    direction: 'inbound'
  });
  isUserRequestModalOpen.value = false;
  userRequest.value = { type: 'Vacaciones', reason: '', date: new Date().toISOString().split('T')[0] };
};

const handleEditRequest = () => {
  const index = requests.value.findIndex(r => r.id === editingRequest.value.id);
  if (index !== -1) {
    requests.value[index] = { ...editingRequest.value };
  }
  isEditRequestModalOpen.value = false;
};

const deleteRequest = (id: number) => {
  if (confirm('¿Estás seguro de que deseas eliminar esta solicitud?')) {
    requests.value = requests.value.filter(r => r.id !== id);
  }
};

const updateStatus = (req: any, newStatus: string) => {
  req.status = newStatus;
};

const renewRequest = (id: number, days: number) => {
  alert(`Advertencia: Solo puedes renovar esta solicitud dentro de ${days} días.`);
};
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-slate-800">Centro de Solicitudes</h2>
      <div class="flex gap-3">
        <button v-if="isAdminOrHR" @click="isNewRequestModalOpen = true" class="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm">
          Solicitar a Empleado
        </button>
        <button @click="isUserRequestModalOpen = true" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          Nueva solicitud
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-4 border-b border-slate-200">
      <button @click="activeTab = 'mis-solicitudes'" :class="{'border-b-2 border-indigo-600 text-indigo-600': activeTab === 'mis-solicitudes'}" class="pb-2 text-sm font-bold text-slate-500 transition-colors">Mis solicitudes</button>
      <button v-if="isAdminOrHR" @click="activeTab = 'recibidas'" :class="{'border-b-2 border-indigo-600 text-indigo-600': activeTab === 'recibidas'}" class="pb-2 text-sm font-bold text-slate-500 transition-colors">Solicitudes recibidas</button>
      
      <div class="h-4 w-px bg-slate-200 mx-2 hidden md:block"></div>
      <div class="flex gap-2 pb-2">
        <button 
          v-for="status in ['Todas', 'En proceso', 'Aprobada', 'Declinada']" 
          :key="status"
          @click="statusFilter = status"
          :class="[
            'px-3 py-1 rounded-full text-xs font-bold transition-all',
            statusFilter === status ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
          ]"
        >
          {{ status === 'En proceso' ? 'Pendientes' : status === 'Declinada' ? 'Rechazadas' : status }}
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div v-if="isAdminOrHR || activeTab === 'mis-solicitudes'" class="flex flex-col md:flex-row gap-4">
      <div class="relative flex-1 group">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" :size="18" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Buscar por tipo o empleado..." 
          class="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm"
        />
      </div>
      <div v-if="isAdminOrHR" class="w-full md:w-40 relative">
        <input 
          v-model="dateFilter"
          type="date"
          class="w-full px-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm"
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

    <Card :title="activeTab === 'mis-solicitudes' ? 'Mis Solicitudes' : 'Solicitudes de mi equipo'">
      <!-- Desktop Table -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-sm text-left text-slate-600">
          <thead class="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-6 py-4">Tipo</th>
              <th class="px-6 py-4">Fecha</th>
              <th class="px-6 py-4">Asignado a / Empleado</th>
              <th class="px-6 py-4">Motivo</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <template v-for="req in filteredRequests" :key="req.id">
              <tr class="bg-white hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4 font-bold text-slate-900">{{ req.type }}</td>
                <td class="px-6 py-4 text-slate-500">{{ req.date }}</td>
                <td class="px-6 py-4 font-medium">{{ req.assignee }}</td>
                <td class="px-6 py-4 flex items-center gap-2">
                  <span class="truncate max-w-[200px] block">{{ req.reason }}</span>
                  <router-link :to="{ name: 'solicitudes-comentario', params: { id: req.id } }" class="text-indigo-600 hover:text-indigo-800" title="Ver comentarios">
                    <Plus :size="16" />
                  </router-link>
                </td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest" 
                    :class="{
                      'bg-amber-100 text-amber-700': req.status === 'En proceso', 
                      'bg-emerald-100 text-emerald-700': req.status === 'Aprobada', 
                      'bg-rose-100 text-rose-700': req.status === 'Cancelada' || req.status === 'Declinada'
                    }">
                    {{ req.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button @click="openEditModal(req)" class="p-1.5 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Editar">
                      <Edit :size="18" />
                    </button>
                    <button @click="deleteRequest(req.id)" class="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors" title="Eliminar">
                      <Trash2 :size="18" />
                    </button>
                    <template v-if="isAdminOrHR && activeTab === 'recibidas' && req.status === 'En proceso'">
                      <button @click="updateStatus(req, 'Aprobada')" class="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors" title="Aceptar">
                        <CheckCircle :size="18" />
                      </button>
                      <button @click="updateStatus(req, 'Declinada')" class="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors" title="Declinar">
                        <XCircle :size="18" />
                      </button>
                    </template>
                    <button v-if="req.daysUntilRenew > 0" @click="renewRequest(req.id, req.daysUntilRenew)" class="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Renovar">
                      <RefreshCw :size="18" />
                    </button>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- Mobile Stack View -->
      <div class="md:hidden space-y-4">
        <div v-for="req in filteredRequests" :key="req.id" class="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
          <div class="flex justify-between items-start">
            <div>
              <h4 class="font-bold text-slate-900">{{ req.type }}</h4>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{{ req.date }}</p>
            </div>
            <span class="px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-widest" 
              :class="{
                'bg-amber-100 text-amber-700': req.status === 'En proceso', 
                'bg-emerald-100 text-emerald-700': req.status === 'Aprobada', 
                'bg-rose-100 text-rose-700': req.status === 'Cancelada' || req.status === 'Declinada'
              }">
              {{ req.status }}
            </span>
          </div>
          
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Empleado</p>
              <p class="text-slate-700 font-medium">{{ req.assignee }}</p>
            </div>
            <div>
              <p class="text-slate-400 uppercase font-bold tracking-tighter">Motivo</p>
              <p class="text-slate-700 font-medium truncate">{{ req.reason }}</p>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/50">
            <button @click="openEditModal(req)" class="p-2 text-slate-400 hover:text-indigo-600">
              <Edit :size="16" />
            </button>
            <button @click="deleteRequest(req.id)" class="p-2 text-slate-400 hover:text-rose-600">
              <Trash2 :size="16" />
            </button>
            <template v-if="isAdminOrHR && activeTab === 'recibidas' && req.status === 'En proceso'">
              <button @click="updateStatus(req, 'Aprobada')" class="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                Aceptar
              </button>
              <button @click="updateStatus(req, 'Declinada')" class="px-3 py-1.5 bg-rose-100 text-rose-700 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                Declinar
              </button>
            </template>
            <button v-if="req.daysUntilRenew > 0" @click="renewRequest(req.id, req.daysUntilRenew)" class="p-2 text-slate-400 hover:text-indigo-600">
              <RefreshCw :size="16" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="filteredRequests.length === 0" class="p-8 text-center text-slate-500 text-sm">
        No hay solicitudes en esta vista.
      </div>
    </Card>

    <!-- Modal Nueva Solicitud (Usuario) -->
    <Modal :show="isUserRequestModalOpen" title="Nueva Solicitud" @close="isUserRequestModalOpen = false">
      <form @submit.prevent="handleUserRequest" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Tipo de Solicitud</label>
          <select v-model="userRequest.type" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Vacaciones</option>
            <option>Día de Asuntos Propios</option>
            <option>Baja Médica</option>
            <option>Formación</option>
            <option>Gasto / Reembolso</option>
            <option>Otro</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Fecha</label>
          <input v-model="userRequest.date" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Motivo / Descripción</label>
          <textarea v-model="userRequest.reason" required rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Explica el motivo de tu solicitud..."></textarea>
        </div>
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
            <Send :size="18" />
            Enviar Solicitud
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal Editar Solicitud -->
    <Modal :show="isEditRequestModalOpen" title="Editar Solicitud" @close="isEditRequestModalOpen = false">
      <form v-if="editingRequest" @submit.prevent="handleEditRequest" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Tipo</label>
          <input v-model="editingRequest.type" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Fecha</label>
          <input v-model="editingRequest.date" type="date" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Asignado a / Empleado</label>
          <input v-model="editingRequest.assignee" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Motivo</label>
          <textarea v-model="editingRequest.reason" required rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"></textarea>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Estado</label>
          <select v-model="editingRequest.status" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option>En proceso</option>
            <option>Aprobada</option>
            <option>Declinada</option>
            <option>Cancelada</option>
          </select>
        </div>
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
            Guardar Cambios
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal Solicitar a Empleado -->
    <Modal :show="isNewRequestModalOpen" title="Nueva Solicitud a Empleado" @close="isNewRequestModalOpen = false">
      <form @submit.prevent="handleCreateRequest" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Empleado</label>
          <select v-model="newRequest.employeeId" required class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="" disabled>Selecciona un empleado...</option>
            <option v-for="emp in employees" :key="emp.id" :value="emp.id">{{ emp.name }}</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Tipo de Solicitud</label>
          <select v-model="newRequest.type" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Documentación (CV, DNI, etc.)</option>
            <option>Completar Curso / Formación</option>
            <option>Cambio de Turno / Día</option>
            <option>Firma de Contrato</option>
            <option>Otro</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Descripción / Instrucciones</label>
          <textarea v-model="newRequest.description" required rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Explica qué necesitas del empleado..."></textarea>
        </div>
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
            <Send :size="18" />
            Enviar Solicitud
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
