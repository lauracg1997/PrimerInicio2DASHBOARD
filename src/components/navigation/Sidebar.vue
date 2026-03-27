<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { 
  LayoutDashboard, 
  UserCircle, 
  Clock, 
  Users, 
  Zap, 
  Euro, 
  FileText, 
  MessageSquare, 
  BarChart3, 
  ShieldAlert, 
  Settings,
  ChevronRight,
  X,
  TrendingUp,
  ShieldCheck,
  Calendar
} from 'lucide-vue-next';
import { useAppState, UserRole } from '@/store/appState';
import Logo from '@/components/common/Logo.vue';

const { state } = useAppState();

// State to manage active group
const activeGroup = ref<string | null>(null);
const isPinned = ref(false);
const isMobileOpen = ref(false);

const toggleGroup = (title: string) => {
  if (activeGroup.value === title) {
    activeGroup.value = null;
  } else {
    activeGroup.value = title;
  }
};

const hoverGroup = (title: string) => {
  if (window.innerWidth > 1024) {
    activeGroup.value = title;
  }
};

const handleMouseLeave = () => {
  if (window.innerWidth > 1024) {
    activeGroup.value = null;
  }
};

const toggleMobile = () => {
  isMobileOpen.value = !isMobileOpen.value;
};

// Click outside logic
const sidebarRef = ref<HTMLElement | null>(null);
const handleClickOutside = (event: MouseEvent) => {
  if (sidebarRef.value && !sidebarRef.value.contains(event.target as Node)) {
    activeGroup.value = null;
    isMobileOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});

defineExpose({ toggleMobile });

const menuGroups = [
  {
    title: 'Inicio',
    icon: LayoutDashboard,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Inicio', icon: LayoutDashboard, path: 'dashboard' },
    ]
  },
  {
    title: 'Perfil',
    icon: UserCircle,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Mi Perfil', icon: UserCircle, path: 'perfil' },
      { name: 'Solicitudes', icon: FileText, path: 'solicitudes' },
      { name: 'Tareas', icon: Zap, path: 'tareas' },
    ]
  },
  {
    title: 'Asistencia',
    icon: Clock,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Fichajes', icon: Clock, path: 'fichajes' },
      { name: 'Horarios y Turnos', icon: Clock, path: 'horarios-turnos' },
      { name: 'Banco de Horas', icon: TrendingUp, path: 'banco-horas' },
      { name: 'Ausencias', icon: FileText, path: 'ausencias' },
      { name: 'Vacaciones', icon: Calendar, path: 'ausencias' },
    ]
  },
  {
    title: 'Equipo',
    icon: Users,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Empleados', icon: Users, path: 'empleados' },
      { name: 'Organigrama', icon: BarChart3, path: 'organigrama' },
      { name: 'Incidencias', icon: ShieldAlert, path: 'incidencias' },
    ]
  },
  {
    title: 'Carrera',
    icon: TrendingUp,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Cursos', icon: Zap, path: 'cursos' },
      { name: 'Certificados', icon: FileText, path: 'certificados' },
      { name: 'Desempeño', icon: BarChart3, path: 'desempeno' },
    ]
  },
  {
    title: 'Nominas y pagos',
    icon: Euro,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Nóminas', icon: Euro, path: 'nominas' },
      { name: 'Gastos', icon: Euro, path: 'gastos' },
    ]
  },
  {
    title: 'Documentos',
    icon: FileText,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Contratos', icon: FileText, path: 'contratos' },
      { name: 'Documentos Globales', icon: FileText, path: 'documentos-global' },
      { name: 'Mis Documentos', icon: FileText, path: 'documentos' },
    ]
  },
  {
    title: 'Foro',
    icon: MessageSquare,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Foro General', icon: MessageSquare, path: 'foro' },
      { name: 'Noticias', icon: MessageSquare, path: 'comunicacion' },
      { name: 'Clima Laboral', icon: MessageSquare, path: 'clima' },
    ]
  },
  {
    title: 'Informes',
    icon: BarChart3,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Reportes', icon: BarChart3, path: 'informes' },
    ]
  },
  {
    title: 'Seguridad Laboral',
    icon: ShieldCheck,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'PRL', icon: ShieldCheck, path: 'prl' },
    ]
  },
  {
    title: 'Configuración',
    icon: Settings,
    roles: [UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.HR, UserRole.ADMIN],
    items: [
      { name: 'Ajustes', icon: Settings, path: 'configuracion' },
      { name: 'Permisos', icon: ShieldAlert, path: 'permisos' },
    ]
  }
];

const isVisible = (group: any) => {
  return group.roles.includes(state.currentRole);
};

const visibleGroups = computed(() => menuGroups.filter(isVisible));

const activeGroupItems = computed(() => {
  const group = menuGroups.find(g => g.title === activeGroup.value);
  return group ? group.items : [];
});
</script>

<template>
  <!-- Mobile Overlay -->
  <div 
    v-if="isMobileOpen" 
    class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden"
    @click="isMobileOpen = false"
  ></div>

  <aside 
    ref="sidebarRef"
    class="fixed lg:sticky top-0 h-screen flex overflow-hidden bg-white shadow-2xl shadow-slate-200/50 z-[70] transition-transform duration-300 lg:translate-x-0"
    :class="[isMobileOpen ? 'translate-x-0' : '-translate-x-full']"
    @mouseleave="handleMouseLeave"
  >
    <!-- Left Strip -->
    <div class="w-20 bg-slate-950 flex flex-col items-center py-8 gap-6 overflow-y-auto no-scrollbar h-full shrink-0 border-r border-white/5">
      <router-link to="/" class="mb-8 hover:scale-110 transition-all shrink-0 p-2 rounded-2xl bg-white shadow-xl shadow-blue-500/20 group">
        <Logo size="lg" :showText="false" />
      </router-link>
      
      <router-link 
        to="/"
        class="flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all w-14 hover:bg-white/5 text-slate-500 hover:text-white shrink-0 group"
        active-class="bg-blue-600 !text-white shadow-lg shadow-blue-600/20"
        @click="activeGroup = null; isMobileOpen = false"
      >
        <LayoutDashboard :size="20" class="group-hover:scale-110 transition-transform" />
        <span class="text-[8px] font-bold uppercase tracking-wider">Inicio</span>
      </router-link>

      <button 
        v-for="group in visibleGroups.filter(g => g.title !== 'Inicio')" 
        :key="group.title"
        @click="toggleGroup(group.title)"
        @mouseenter="hoverGroup(group.title)"
        class="flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all w-14 hover:bg-white/5 shrink-0 group"
        :class="activeGroup === group.title ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-white'"
      >
        <component :is="group.icon" :size="20" class="group-hover:scale-110 transition-transform" />
        <span class="text-[8px] font-bold uppercase tracking-wider text-center leading-tight px-1">{{ group.title.split(' ')[0] }}</span>
      </button>
    </div>

    <!-- Right Panel -->
    <div v-if="activeGroup" class="w-64 bg-white border-r border-slate-100 flex flex-col shadow-2xl shadow-slate-200/50 animate-in slide-in-from-left-4 duration-300">
      <div class="p-6 border-b border-slate-50 flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-lg text-slate-900 tracking-tight">{{ activeGroup }}</h2>
          <p class="text-[9px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Gestión de {{ activeGroup.toLowerCase() }}</p>
        </div>
        <button @click="activeGroup = null" class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
          <X :size="14" />
        </button>
      </div>
      
      <nav class="flex-1 p-4 overflow-y-auto no-scrollbar">
        <ul class="space-y-1">
          <li v-for="item in activeGroupItems" :key="item.name">
            <router-link 
              :to="{ name: item.path }" 
              class="flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold transition-all group hover:bg-blue-50/50 text-slate-600 hover:text-blue-600 border border-transparent hover:border-blue-100/50"
              active-class="bg-blue-50 !text-blue-600 !border-blue-100 shadow-sm"
              @click="activeGroup = null; isMobileOpen = false"
            >
              <div class="flex items-center gap-3">
                <div class="p-1.5 rounded-lg bg-slate-50 group-hover:bg-white transition-colors shadow-sm">
                  <component :is="item.icon" :size="14" class="text-slate-400 group-hover:text-blue-600 transition-colors" :class="{ 'text-blue-600': $route.name === item.path }" />
                </div>
                <span class="tracking-tight">{{ item.name }}</span>
              </div>
              <ChevronRight :size="12" class="text-slate-300 group-hover:text-blue-400 transition-colors" />
            </router-link>
          </li>
        </ul>
      </nav>
      
      <div class="p-6 bg-slate-50/50 border-t border-slate-100">
        <div class="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Estado del sistema</p>
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span class="text-xs font-bold text-slate-700">Operativo</span>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>
