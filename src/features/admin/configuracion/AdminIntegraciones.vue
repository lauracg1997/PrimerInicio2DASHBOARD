<script setup lang="ts">
import { 
  Zap, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw
} from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold text-slate-800">Integraciones</h2>
      <p class="text-slate-500">Conecta HR SaaS con tus herramientas favoritas.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <Card v-for="app in [
        { name: 'Google Workspace', type: 'SSO & Calendar', status: 'connected', color: 'blue' },
        { name: 'Slack', type: 'Comunicación', status: 'connected', color: 'purple' },
        { name: 'SAP SuccessFactors', type: 'ERP', status: 'error', color: 'slate' },
        { name: 'Microsoft Azure AD', type: 'SSO', status: 'disconnected', color: 'sky' },
        { name: 'A3 Nóminas', type: 'Contabilidad', status: 'connected', color: 'orange' },
        { name: 'Zoom', type: 'Videollamadas', status: 'disconnected', color: 'blue' }
      ]" :key="app.name">
        <div class="flex items-start justify-between mb-6">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl" :class="`bg-${app.color}-500 shadow-lg shadow-${app.color}-100`">
            {{ app.name.charAt(0) }}
          </div>
          <div v-if="app.status === 'connected'" class="flex items-center gap-1 text-emerald-500">
            <CheckCircle2 :size="16" />
            <span class="text-[10px] font-bold uppercase">Activo</span>
          </div>
          <div v-else-if="app.status === 'error'" class="flex items-center gap-1 text-rose-500">
            <AlertCircle :size="16" />
            <span class="text-[10px] font-bold uppercase">Error</span>
          </div>
          <div v-else class="flex items-center gap-1 text-slate-300">
            <span class="text-[10px] font-bold uppercase">Inactivo</span>
          </div>
        </div>

        <div class="mb-6">
          <h4 class="font-bold text-slate-800">{{ app.name }}</h4>
          <p class="text-xs text-slate-500">{{ app.type }}</p>
        </div>

        <div class="flex items-center gap-2">
          <button v-if="app.status === 'connected'" class="flex-1 py-2 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
            <RefreshCw :size="14" />
            Sincronizar
          </button>
          <button v-else class="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors">
            Configurar
          </button>
          <button class="p-2 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600">
            <ExternalLink :size="16" />
          </button>
        </div>
      </Card>
    </div>
  </div>
</template>
