<script setup lang="ts">
import { 
  Shield, 
  Lock, 
  Eye, 
  Edit, 
  Trash2,
  Plus
} from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-slate-800">Permisos y Accesos</h2>
        <p class="text-slate-500">Configura qué puede hacer cada rol en la plataforma.</p>
      </div>
      <button class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2">
        <Plus :size="18" />
        Nuevo Permiso
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Roles List -->
      <div class="lg:col-span-1 space-y-4">
        <div v-for="role in ['Administrador', 'RRHH', 'Empleado', 'Manager']" :key="role" 
          class="p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-500 transition-all"
          :class="{'border-indigo-600 ring-2 ring-indigo-50 shadow-sm': role === 'RRHH'}"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-slate-100 rounded-lg text-slate-600">
                <Shield :size="18" />
              </div>
              <span class="font-bold text-slate-800">{{ role }}</span>
            </div>
            <span class="text-[10px] font-bold text-slate-400 uppercase">24 Permisos</span>
          </div>
        </div>
      </div>

      <!-- Permissions Matrix -->
      <Card class="lg:col-span-2" title="Matriz de Permisos: RRHH">
        <div class="space-y-8">
          <div v-for="module in ['Gestión de Empleados', 'Tiempo y Presencia', 'Compensación']" :key="module">
            <h4 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <div class="w-1.5 h-4 bg-indigo-500 rounded-full"></div>
              {{ module }}
            </h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="action in ['Ver', 'Crear', 'Editar', 'Eliminar']" :key="action" class="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div class="flex items-center gap-3">
                  <div class="p-1.5 bg-white rounded-lg text-slate-400">
                    <Lock v-if="action === 'Eliminar'" :size="14" />
                    <Eye v-else-if="action === 'Ver'" :size="14" />
                    <Edit v-else :size="14" />
                  </div>
                  <span class="text-sm text-slate-600">{{ action }} {{ module }}</span>
                </div>
                <div class="w-10 h-5 bg-indigo-600 rounded-full relative cursor-pointer">
                  <div class="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
