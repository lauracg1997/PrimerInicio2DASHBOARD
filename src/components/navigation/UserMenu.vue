<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppState } from '@/store/appState';
import { User, Settings, LogOut, ChevronDown } from 'lucide-vue-next';

const router = useRouter();
const { state, setRole } = useAppState();
const isOpen = ref(false);

const handleLogout = () => {
  setRole(null as any);
  router.push({ name: 'login' });
};
</script>

<template>
  <div class="relative">
    <button 
      @click="isOpen = !isOpen"
      class="flex items-center gap-2 hover:bg-slate-50 p-1 rounded-lg transition-colors"
    >
      <img 
        :src="state.user.avatar" 
        alt="User" 
        class="w-8 h-8 rounded-full object-cover border border-slate-200"
        referrerpolicy="no-referrer"
      />
      <div class="hidden sm:block text-left">
        <p class="text-sm font-medium text-slate-700 leading-none">{{ state.user.name }}</p>
      </div>
      <ChevronDown :size="16" class="text-slate-400" />
    </button>

    <!-- Dropdown -->
    <div 
      v-if="isOpen"
      class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50"
    >
      <a href="#" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors">
        <User :size="18" />
        <span>Mi perfil</span>
      </a>
      <a href="#" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors">
        <Settings :size="18" />
        <span>Configuración</span>
      </a>
      <hr class="my-2 border-slate-100" />
      <button 
        @click="handleLogout"
        class="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
      >
        <LogOut :size="18" />
        <span>Cerrar sesión</span>
      </button>
    </div>
  </div>
</template>
