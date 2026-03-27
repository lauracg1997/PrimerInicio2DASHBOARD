<script setup lang="ts">
import { ref, computed } from 'vue';
import { User, Mail, Phone, MapPin, Briefcase, Calendar, ShieldCheck, Lock, Clock, Trash2, PauseCircle } from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';
import { useAppState } from '@/store/appState';

const { state } = useAppState();
const activeTab = ref('personal');
const isEditing = ref(false);

// Timeline calculation
const joinedDate = new Date('2024-06-15');
const timeWithUs = computed(() => {
  const now = new Date();
  const diff = now.getTime() - joinedDate.getTime();
  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
  const months = Math.floor((diff % (1000 * 60 * 60 * 24 * 365)) / (1000 * 60 * 60 * 24 * 30));
  const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 30)) / (1000 * 60 * 60 * 24));
  return `${years} años, ${months} meses y ${days} días`;
});
</script>

<template>
  <div class="space-y-6 max-w-5xl mx-auto">
    <!-- Header -->
    <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
      <div class="flex items-center gap-6">
        <img :src="state.user.avatar" class="w-24 h-24 rounded-full border-4 border-slate-50" />
        <div>
          <h2 class="text-3xl font-bold text-slate-800">{{ state.user.name }}</h2>
          <p class="text-slate-500 font-medium">Senior Product Designer</p>
          <div class="flex gap-2 mt-2">
            <span class="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold uppercase">En la oficina</span>
            <span class="text-xs text-slate-400 font-medium">{{ timeWithUs }} con nosotros</span>
          </div>
        </div>
      </div>
      <button @click="isEditing = !isEditing" class="px-4 py-2 bg-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-200">
        {{ isEditing ? 'Guardar Cambios' : 'Editar Ficha' }}
      </button>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
      <button @click="activeTab = 'personal'" :class="['px-6 py-3 rounded-xl text-sm font-bold', activeTab === 'personal' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500']">Personal</button>
      <button @click="activeTab = 'laboral'" :class="['px-6 py-3 rounded-xl text-sm font-bold', activeTab === 'laboral' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500']">Laboral y Finanzas</button>
      <button @click="activeTab = 'seguridad'" :class="['px-6 py-3 rounded-xl text-sm font-bold', activeTab === 'seguridad' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500']">Configuración y Seguridad</button>
    </div>

    <!-- Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <!-- Pestaña Personal -->
        <Card v-if="activeTab === 'personal'" title="Datos Personales">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Nombre</label><span class="text-sm font-medium">{{ state.user.name.split(' ')[0] }}</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Apellidos</label><span class="text-sm font-medium">{{ state.user.name.split(' ').slice(1).join(' ') }}</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Nacionalidad</label><span class="text-sm font-medium">Española</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Estado Civil</label><span class="text-sm font-medium">Casado</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Fecha Nacimiento</label><span class="text-sm font-medium">12/05/1990</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Género</label><span class="text-sm font-medium">Masculino</span></div>
            <div class="col-span-2 flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Domicilio</label><span class="text-sm font-medium">Calle Falsa 123</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Código Postal</label><span class="text-sm font-medium">28001</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Localidad</label><span class="text-sm font-medium">Madrid</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Provincia</label><span class="text-sm font-medium">Madrid</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">País</label><span class="text-sm font-medium">España</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Email Empresa</label><a href="mailto:juan@empresa.com" class="text-sm font-medium text-indigo-600">juan@empresa.com</a></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Email Personal</label><a href="mailto:juan@gmail.com" class="text-sm font-medium text-indigo-600">juan@gmail.com</a></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Teléfono Empresa</label><a href="tel:+34910000000" class="text-sm font-medium text-indigo-600">+34 910 000 000</a></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Teléfono Personal</label><a href="tel:+34600000000" class="text-sm font-medium text-indigo-600">+34 600 000 000</a></div>
            <div class="flex flex-col items-end">
              <label class="text-xs font-bold text-slate-400 uppercase flex items-center gap-1">DNI <Lock :size="10"/></label>
              <span class="text-sm font-medium">12345678X</span>
            </div>
          </div>
        </Card>

        <!-- Pestaña Laboral y Finanzas -->
        <Card v-if="activeTab === 'laboral'" title="Datos Laborales y Finanzas">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Centro de trabajo</label><span class="text-sm font-medium">Madrid Central</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Puesto</label><span class="text-sm font-medium">Senior Product Designer</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Departamento</label><span class="text-sm font-medium">IT</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Categoría</label><span class="text-sm font-medium">Senior</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Nº Seguridad Social</label><span class="text-sm font-medium">28/123456789</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Hijos a cargo</label><span class="text-sm font-medium">2</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Discapacidad</label><span class="text-sm font-medium">0%</span></div>
            <div class="col-span-2 border-t pt-4 mt-2"><h4 class="text-sm font-bold text-slate-700 mb-2">Datos Bancarios</h4></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Titular</label><span class="text-sm font-medium">Juan Pérez</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">Entidad</label><span class="text-sm font-medium">Banco Santander</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">IBAN</label><span class="text-sm font-medium">ES80 0000 0000 0000 0000 0000</span></div>
            <div class="flex flex-col"><label class="text-xs font-bold text-slate-400 uppercase">BIC</label><span class="text-sm font-medium">BSCHESMM</span></div>
          </div>
        </Card>
        
        <Card v-if="activeTab === 'seguridad'" title="Configuración y Seguridad">
          <p class="text-sm text-slate-500">Opciones de seguridad y configuración de cuenta.</p>
        </Card>
      </div>

      <!-- Admin Panel -->
      <div class="space-y-6">
        <Card title="Panel de Control (RRHH)">
          <div class="space-y-3">
            <button class="w-full flex items-center justify-center gap-2 p-3 bg-amber-50 text-amber-700 rounded-xl font-bold text-sm hover:bg-amber-100">
              <PauseCircle :size="18" /> Pausar Acceso
            </button>
            <button class="w-full flex items-center justify-center gap-2 p-3 bg-rose-50 text-rose-700 rounded-xl font-bold text-sm hover:bg-rose-100">
              <Trash2 :size="18" /> Baja Definitiva
            </button>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>
