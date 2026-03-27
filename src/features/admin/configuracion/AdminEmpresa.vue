<script setup lang="ts">
import { 
  Building2, 
  ShieldCheck, 
  Zap, 
  Globe,
  ArrowRight
} from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-slate-800">Configuración del Sistema</h2>
        <p class="text-slate-500">Gestiona los ajustes globales, roles y seguridad.</p>
      </div>
    </div>

    <!-- Config Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <!-- Empresa -->
      <Card title="Datos de Empresa">
        <div class="space-y-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
              <Building2 :size="24" />
            </div>
            <div>
              <p class="font-semibold text-slate-800">Sede Central</p>
              <p class="text-xs text-slate-500">Madrid, España</p>
            </div>
          </div>
          <div class="space-y-3">
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">CIF</span>
              <span class="font-medium">B12345678</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-slate-500">Centros</span>
              <span class="font-medium">4 centros activos</span>
            </div>
          </div>
          <button class="w-full py-2 bg-slate-50 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-100 transition-colors">
            Editar información
          </button>
        </div>
      </Card>

      <!-- Roles y Permisos -->
      <Card title="Roles y Seguridad">
        <div class="space-y-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <ShieldCheck :size="24" />
            </div>
            <div>
              <p class="font-semibold text-slate-800">Gestión de Acceso</p>
              <p class="text-xs text-slate-500">3 roles definidos</p>
            </div>
          </div>
          <div class="space-y-2">
            <div v-for="role in ['Administrador', 'RRHH', 'Empleado']" :key="role" class="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg group cursor-pointer">
              <span class="text-sm text-slate-600">{{ role }}</span>
              <ArrowRight :size="14" class="text-slate-300 group-hover:text-indigo-500" />
            </div>
          </div>
        </div>
      </Card>

      <!-- Integraciones -->
      <Card title="Integraciones Activas">
        <div class="space-y-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Zap :size="24" />
            </div>
            <div>
              <p class="font-semibold text-slate-800">Conexiones Externas</p>
              <p class="text-xs text-slate-500">5 servicios conectados</p>
            </div>
          </div>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-[10px] font-bold text-blue-600">SSO</div>
                <span class="text-sm text-slate-600">Google Workspace</span>
              </div>
              <div class="w-8 h-4 bg-emerald-500 rounded-full relative">
                <div class="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 bg-slate-100 rounded flex items-center justify-center text-[10px] font-bold text-slate-600">ERP</div>
                <span class="text-sm text-slate-600">SAP Integration</span>
              </div>
              <div class="w-8 h-4 bg-slate-200 rounded-full relative">
                <div class="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
