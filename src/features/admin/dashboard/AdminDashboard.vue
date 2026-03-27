<script setup lang="ts">
import { 
  Users, 
  DollarSign, 
  Activity, 
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h2 class="text-2xl font-bold text-slate-800">Dashboard de Administración</h2>
      <p class="text-slate-500">Métricas globales y estado del sistema.</p>
    </div>

    <!-- Global Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <div class="flex items-center justify-between mb-4">
          <div class="p-2 bg-indigo-50 rounded-lg text-indigo-600">
            <Users :size="24" />
          </div>
          <div class="flex items-center text-emerald-500 text-xs font-bold">
            <ArrowUpRight :size="14" />
            12%
          </div>
        </div>
        <p class="text-sm font-medium text-slate-500">Usuarios Activos</p>
        <h3 class="text-2xl font-bold text-slate-800">8,432</h3>
      </Card>

      <Card>
        <div class="flex items-center justify-between mb-4">
          <div class="p-2 bg-emerald-50 rounded-lg text-emerald-600">
            <DollarSign :size="24" />
          </div>
          <div class="flex items-center text-rose-500 text-xs font-bold">
            <ArrowDownRight :size="14" />
            2.4%
          </div>
        </div>
        <p class="text-sm font-medium text-slate-500">Coste Mensual</p>
        <h3 class="text-2xl font-bold text-slate-800">42.5k €</h3>
      </Card>

      <Card>
        <div class="flex items-center justify-between mb-4">
          <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
            <Activity :size="24" />
          </div>
          <span class="text-[10px] font-bold text-slate-400 uppercase">Salud</span>
        </div>
        <p class="text-sm font-medium text-slate-500">Uptime Sistema</p>
        <h3 class="text-2xl font-bold text-slate-800">99.98%</h3>
      </Card>

      <Card>
        <div class="flex items-center justify-between mb-4">
          <div class="p-2 bg-rose-50 rounded-lg text-rose-600">
            <ShieldAlert :size="24" />
          </div>
          <span class="text-xs font-bold text-rose-500 bg-rose-50 px-2 py-1 rounded-full">3 Críticas</span>
        </div>
        <p class="text-sm font-medium text-slate-500">Alertas Seguridad</p>
        <h3 class="text-2xl font-bold text-slate-800">14</h3>
      </Card>
    </div>

    <!-- Charts Placeholder -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <Card title="Distribución de Roles" class="lg:col-span-1">
        <div class="h-64 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-xl">
          <p class="text-slate-400 text-sm italic">Gráfico de Tarta</p>
        </div>
      </Card>
      
      <Card title="Actividad del Sistema (7 días)" class="lg:col-span-2">
        <div class="h-64 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-xl">
          <p class="text-slate-400 text-sm italic">Gráfico de Líneas</p>
        </div>
      </Card>
    </div>
  </div>
</template>
