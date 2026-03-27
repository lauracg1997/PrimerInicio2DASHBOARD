<script setup lang="ts">
import { ref } from 'vue';
import { Search, Bell, Menu, ShieldCheck, X } from 'lucide-vue-next';
import UserMenu from './UserMenu.vue';
import { useAppState } from '@/store/appState';

const { state, removeNotification } = useAppState();

const formatTime = (totalSeconds: number) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const emit = defineEmits(['toggle-sidebar']);

const isNotificationsOpen = ref(false);
</script>

<template>
  <header class="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 relative">
    <div class="absolute inset-0 bg-grid-mesh-slate-200 pointer-events-none opacity-50" style="mask-image: linear-gradient(to bottom, black 10%, transparent 90%); -webkit-mask-image: linear-gradient(to bottom, black 10%, transparent 90%);"></div>
    <div class="relative flex items-center gap-4 md:gap-6 flex-1 w-full">
      <button 
        @click="emit('toggle-sidebar')"
        class="lg:hidden p-2.5 text-slate-500 hover:bg-slate-50 rounded-2xl transition-all active:scale-90"
      >
        <Menu :size="20" />
      </button>
      
      <div class="relative max-w-md w-full hidden md:block group">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" :size="18" />
        <input 
          type="text" 
          placeholder="Buscar empleados, documentos, tareas..." 
          class="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-transparent rounded-2xl text-sm font-medium outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-500/5 transition-all"
        />
      </div>
    </div>

    <div class="relative z-10 flex items-center gap-4">
      <!-- Fichar Button & Timer -->
      <div class="hidden sm:flex items-center gap-4 px-5 py-2.5 bg-white rounded-2xl border border-slate-100 mr-2 shadow-sm relative overflow-hidden group">
        <div 
          class="absolute inset-0 bg-grid-mesh-slate-200 opacity-50 group-hover:scale-110 transition-transform duration-700"
        ></div>
        <div class="relative flex items-center gap-4">
          <div class="flex flex-col items-end">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none mb-1">
              {{ state.isClockedIn ? (state.isPaused ? 'En Pausa' : 'En Curso') : 'Sin Fichar' }}
            </span>
            <span class="text-sm font-semibold font-mono text-slate-700 tracking-tighter leading-none">
              {{ formatTime(state.secondsToday) }}
            </span>
          </div>
          <button 
            class="px-6 py-2 bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-semibold rounded-xl transition-all shadow-lg shadow-sky-100 active:scale-95 flex items-center gap-2"
            @click="$router.push({ name: 'fichajes' })"
          >
            <div class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="state.isClockedIn && !state.isPaused"></div>
            FICHAR
          </button>
        </div>
      </div>

      <div class="relative">
        <button 
          @click="isNotificationsOpen = !isNotificationsOpen"
          class="p-2.5 text-slate-500 hover:bg-slate-50 rounded-2xl relative transition-all active:scale-90"
        >
          <Bell :size="20" />
          <span v-if="state.notifications.length > 0" class="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
        </button>

        <!-- Dropdown -->
        <div 
          v-if="isNotificationsOpen"
          class="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-bold text-slate-900 tracking-tight">Notificaciones</h3>
            <button @click="isNotificationsOpen = false" class="text-slate-400 hover:text-slate-600 p-1">
              <X :size="16" />
            </button>
          </div>
          <ul v-if="state.notifications.length > 0" class="space-y-4 max-h-96 overflow-y-auto no-scrollbar">
            <li v-for="n in state.notifications" :key="n.id" class="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all cursor-pointer relative group">
              <button @click.stop="removeNotification(n.id)" class="absolute top-2 right-2 p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <X :size="12" />
              </button>
              <h4 class="text-sm font-bold text-slate-900 tracking-tight">{{ n.title }}</h4>
              <p class="text-xs text-slate-500 mt-1 leading-relaxed">{{ n.description }}</p>
              <span class="text-[10px] font-bold text-indigo-500 mt-3 block uppercase tracking-wider">{{ n.date }}</span>
            </li>
          </ul>
          <div v-else class="py-8 text-center">
            <p class="text-sm text-slate-400">No tienes notificaciones</p>
          </div>
        </div>
      </div>
      
      <div class="h-8 w-px bg-slate-100 mx-2"></div>
      
      <UserMenu />
    </div>
  </header>
</template>
