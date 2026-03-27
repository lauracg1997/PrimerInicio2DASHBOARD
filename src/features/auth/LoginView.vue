<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAppState, UserRole } from '@/store/appState';
import { Lock, Mail, Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from 'lucide-vue-next';
import Modal from '@/components/common/Modal.vue';
import Logo from '@/components/common/Logo.vue';

const router = useRouter();
const { setRole } = useAppState();
const isLoading = ref(false);
const showPassword = ref(false);
const isErrorModalOpen = ref(false);
const error = ref('');

const credentials = ref({
  email: '',
  password: ''
});

const handleLogin = () => {
  error.value = '';
  isLoading.value = true;

  // Lógica de autenticación para la demo
  setTimeout(() => {
    const { email, password } = credentials.value;
    
    if (password !== 'pass123') {
      error.value = 'Contraseña incorrecta. Intente con "pass123"';
      isErrorModalOpen.value = true;
      isLoading.value = false;
      return;
    }

    if (email === 'empleado@talentionhr.com' || email === 'empleado@open2time.com') {
      setRole(UserRole.EMPLOYEE);
    } else if (email === 'rrhh@talentionhr.com' || email === 'rrhh@open2time.com') {
      setRole(UserRole.HR);
    } else if (email === 'admin@talentionhr.com' || email === 'admin@open2time.com') {
      setRole(UserRole.ADMIN);
    } else {
      error.value = 'Usuario no reconocido. Use los correos de la demo.';
      isErrorModalOpen.value = true;
      isLoading.value = false;
      return;
    }

    router.push({ name: 'dashboard' });
    isLoading.value = false;
  }, 1200);
};
</script>

<template>
  <div class="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-sans">
    <div class="w-full max-w-[440px] space-y-10">
      <!-- Brand Header -->
      <div class="text-center space-y-6 flex flex-col items-center">
        <Logo size="lg" :showText="false" />
        <div class="space-y-1">
          <h1 class="text-3xl font-bold text-slate-900 tracking-tight">talention<span class="text-blue-500">HR</span></h1>
          <p class="text-sm text-slate-500 font-medium">Gestión inteligente de capital humano</p>
        </div>
      </div>

      <!-- Login Form -->
      <div class="bg-white p-10 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div class="space-y-2">
            <label class="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Corporativo</label>
            <div class="relative group">
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" :size="18" />
              <input 
                v-model="credentials.email"
                type="email" 
                required
                placeholder="usuario@talentionhr.com"
                class="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between px-1">
              <label class="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Contraseña</label>
              <a href="#" class="text-[11px] font-bold text-indigo-600 hover:text-indigo-700">¿Olvidaste la clave?</a>
            </div>
            <div class="relative group">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" :size="18" />
              <input 
                v-model="credentials.password"
                :type="showPassword ? 'text' : 'password'" 
                required
                placeholder="••••••••"
                class="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
              />
              <button 
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
              >
                <Eye v-if="!showPassword" :size="18" />
                <EyeOff v-else :size="18" />
              </button>
            </div>
          </div>

          <button 
            type="submit"
            :disabled="isLoading"
            class="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <template v-if="isLoading">
              <Loader2 class="animate-spin" :size="20" />
              <span>Verificando...</span>
            </template>
            <template v-else>
              <span>Iniciar sesión</span>
            </template>
          </button>
        </form>

        <!-- Demo Info -->
        <div class="mt-10 pt-8 border-t border-slate-50">
          <p class="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] text-center mb-4">Credenciales de Demostración</p>
          <div class="space-y-2">
            <div v-for="u in ['empleado', 'rrhh', 'admin']" :key="u" class="flex flex-col px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-500 uppercase">{{ u }}</span>
                <span class="text-[10px] font-medium text-slate-400">{{ u }}@talentionhr.com</span>
              </div>
              <div class="text-[9px] text-slate-300 italic text-right">También: {{ u }}@open2time.com</div>
            </div>
          </div>
        </div>
      </div>

      <p class="text-center text-[11px] text-slate-400 font-medium">
        &copy; 2026 TalentionHR Systems. Todos los derechos reservados.
      </p>
    </div>
    <Modal :show="isErrorModalOpen" title="Usuario no reconocido" @close="isErrorModalOpen = false">
      <div class="space-y-4 text-center">
        <div class="flex items-center justify-center text-rose-500">
          <AlertCircle :size="48" />
        </div>
        <p class="text-sm text-slate-600">{{ error }}</p>
        <button @click="isErrorModalOpen = false" class="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all">
          Volver a intentar
        </button>
      </div>
    </Modal>
  </div>
</template>
