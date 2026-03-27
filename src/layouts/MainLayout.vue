<script setup lang="ts">
import { ref } from 'vue';
import Sidebar from '@/components/navigation/Sidebar.vue';
import Topbar from '@/components/navigation/Topbar.vue';

const sidebarRef = ref<any>(null);

const toggleMobileSidebar = () => {
  if (sidebarRef.value) {
    sidebarRef.value.toggleMobile();
  }
};
</script>

<template>
  <div class="flex h-screen bg-slate-50">
    <!-- Sidebar -->
    <Sidebar ref="sidebarRef" />

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Topbar -->
      <Topbar @toggle-sidebar="toggleMobileSidebar" />

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto p-4 md:p-6">
        <div class="max-w-7xl mx-auto">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>
