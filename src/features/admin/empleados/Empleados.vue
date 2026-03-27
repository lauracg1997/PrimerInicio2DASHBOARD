<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  MoreHorizontal,
  Mail,
  Phone,
  MapPin,
  UserPlus
} from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
import Modal from '@/components/common/Modal.vue';

const searchQuery = ref('');
const isModalOpen = ref(false);
const newEmployee = ref({
  name: '',
  role: '',
  dept: 'IT',
  email: '',
  location: 'Madrid'
});

const employees = ref([
  { id: 1, name: 'Juan Pérez', role: 'Senior Developer', dept: 'IT', status: 'Activo', email: 'juan.perez@empresa.com', phone: '+34 600 000 001', location: 'Madrid' },
  { id: 2, name: 'Ana García', role: 'HR Manager', dept: 'RRHH', status: 'Activo', email: 'ana.garcia@empresa.com', phone: '+34 600 000 002', location: 'Barcelona' },
  { id: 3, name: 'Carlos Ruiz', role: 'Product Designer', dept: 'Diseño', status: 'Baja Temporal', email: 'carlos.ruiz@empresa.com', phone: '+34 600 000 003', location: 'Remoto' },
  { id: 4, name: 'Marta López', role: 'Accountant', dept: 'Finanzas', status: 'Activo', email: 'marta.lopez@empresa.com', phone: '+34 600 000 004', location: 'Madrid' },
  { id: 5, name: 'David Sanz', role: 'Marketing Lead', dept: 'Marketing', status: 'Activo', email: 'david.sanz@empresa.com', phone: '+34 600 000 005', location: 'Valencia' },
]);

const filteredEmployees = computed(() => {
  return employees.value.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    emp.dept.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const handleAddEmployee = () => {
  employees.value.unshift({
    id: Date.now(),
    ...newEmployee.value,
    status: 'Activo',
    phone: '+34 000 000 000'
  });
  isModalOpen.value = false;
  newEmployee.value = { name: '', role: '', dept: 'IT', email: '', location: 'Madrid' };
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold text-slate-800">BBDD de Empleados</h2>
        <p class="text-slate-500">Directorio maestro y gestión de fichas de personal.</p>
      </div>
      <div class="flex items-center gap-3">
        <button class="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
          <Download :size="18" />
          Exportar
        </button>
        <button @click="isModalOpen = true" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100">
          <Plus :size="18" />
          Nuevo Empleado
        </button>
      </div>
    </div>

    <Card>
      <!-- ... (Search and Table content remains same) ... -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div class="relative flex-1 max-w-md">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Buscar por nombre, cargo o departamento..." 
            class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div class="flex items-center gap-2">
          <button class="p-2.5 text-slate-500 hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors">
            <Filter :size="20" />
          </button>
          <select class="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500">
            <option>Todos los departamentos</option>
            <option>IT</option>
            <option>RRHH</option>
            <option>Diseño</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-separate border-spacing-y-2">
          <thead>
            <tr class="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              <th class="px-4 py-2">Empleado</th>
              <th class="px-4 py-2">Departamento / Cargo</th>
              <th class="px-4 py-2">Contacto</th>
              <th class="px-4 py-2">Estado</th>
              <th class="px-4 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in filteredEmployees" :key="emp.id" class="group hover:bg-slate-50 transition-colors">
              <td class="px-4 py-4 bg-white border-y border-l border-slate-100 first:rounded-l-2xl group-hover:bg-slate-50 transition-colors shadow-sm">
                <div class="flex items-center gap-3">
                  <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${emp.name}`" class="w-10 h-10 rounded-full bg-slate-100" referrerpolicy="no-referrer" />
                  <div>
                    <p class="text-sm font-bold text-slate-800">{{ emp.name }}</p>
                    <div class="flex items-center gap-1 text-[10px] text-slate-400">
                      <MapPin :size="10" />
                      <span>{{ emp.location }}</span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4 bg-white border-y border-slate-100 group-hover:bg-slate-50 transition-colors shadow-sm">
                <p class="text-sm font-medium text-slate-700">{{ emp.dept }}</p>
                <p class="text-xs text-slate-400">{{ emp.role }}</p>
              </td>
              <td class="px-4 py-4 bg-white border-y border-slate-100 group-hover:bg-slate-50 transition-colors shadow-sm">
                <div class="flex flex-col gap-1">
                  <div class="flex items-center gap-2 text-xs text-slate-500">
                    <Mail :size="12" class="text-slate-300" />
                    <span>{{ emp.email }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-slate-500">
                    <Phone :size="12" class="text-slate-300" />
                    <span>{{ emp.phone }}</span>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4 bg-white border-y border-slate-100 group-hover:bg-slate-50 transition-colors shadow-sm">
                <span 
                  class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  :class="emp.status === 'Activo' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'"
                >
                  {{ emp.status }}
                </span>
              </td>
              <td class="px-4 py-4 bg-white border-y border-r border-slate-100 last:rounded-r-2xl text-right group-hover:bg-slate-50 transition-colors shadow-sm">
                <button class="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <MoreHorizontal :size="20" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>

    <!-- Modal Nuevo Empleado -->
    <Modal :show="isModalOpen" title="Añadir Nuevo Empleado" @close="isModalOpen = false">
      <form @submit.prevent="handleAddEmployee" class="space-y-4">
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Nombre Completo</label>
          <input v-model="newEmployee.name" required type="text" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ej. María García" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Cargo</label>
            <input v-model="newEmployee.role" required type="text" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ej. UX Designer" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-400 uppercase">Departamento</label>
            <select v-model="newEmployee.dept" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500">
              <option>IT</option>
              <option>RRHH</option>
              <option>Diseño</option>
              <option>Marketing</option>
            </select>
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-slate-400 uppercase">Email Corporativo</label>
          <input v-model="newEmployee.email" required type="email" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="maria@empresa.com" />
        </div>
        <div class="pt-4">
          <button type="submit" class="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
            <UserPlus :size="18" />
            Crear Ficha de Empleado
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
