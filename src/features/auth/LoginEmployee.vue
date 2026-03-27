<script setup lang="ts">
import { ref } from 'vue';
import { Eye, EyeOff, LogIn } from 'lucide-vue-next';

const showPassword = ref(false);
</script>

<template>
  <div class="space-y-6">
    <div class="space-y-2">
      <label class="text-sm font-semibold text-slate-700">Email Corporativo</label>
      <input 
        type="email" 
        placeholder="ejemplo@empresa.com" 
        class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
      />
    </div>

    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <label class="text-sm font-semibold text-slate-700">Contraseña</label>
        <a href="#" class="text-xs font-bold text-indigo-600 hover:underline">¿Olvidaste tu contraseña?</a>
      </div>
      <div class="relative">
        <input 
          :type="showPassword ? 'text' : 'password'" 
          placeholder="••••••••" 
          class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
        />
        <button 
          @click="showPassword = !showPassword"
          class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          <Eye v-if="!showPassword" :size="20" />
          <EyeOff v-else :size="20" />
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <input type="checkbox" id="remember" class="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
      <label for="remember" class="text-sm text-slate-600">Recordar sesión</label>
    </div>

    <button class="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
      <LogIn :size="20" />
      Iniciar Sesión
    </button>

    <div class="relative py-4">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-slate-100"></div>
      </div>
      <div class="relative flex justify-center text-xs uppercase">
        <span class="bg-white px-2 text-slate-400">O accede con</span>
      </div>
    </div>

    <button class="w-full py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-3">
      <img src="https://www.google.com/favicon.ico" class="w-5 h-5" />
      Google Workspace
    </button>
  </div>
</template>
