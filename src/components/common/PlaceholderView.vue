<script setup lang="ts">
import { useRoute } from 'vue-router';
import { AlertCircle } from 'lucide-vue-next';
import Card from '@/components/common/Card.vue';

const route = useRoute();
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-3xl font-bold text-slate-800 tracking-tight capitalize">{{ route.name?.toString().replace('-', ' ') }}</h2>
    </div>

    <Card class="flex flex-col items-center justify-center py-20 text-center">
      <div class="p-4 bg-indigo-50 text-indigo-600 rounded-full mb-4">
        <AlertCircle :size="48" />
      </div>
      <h3 class="text-xl font-bold text-slate-800 mb-2">Módulo en Desarrollo</h3>
      <p class="text-slate-500 max-w-md">
        Estamos trabajando para traerte la mejor experiencia en el módulo de <span class="font-bold text-indigo-600">{{ route.name }}</span>. 
        Estará disponible en la próxima actualización del Sprint.
      </p>
      <button @click="$router.back()" class="mt-8 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
        Volver Atrás
      </button>
    </Card>
  </div>
</template>
