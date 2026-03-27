<script setup lang="ts">
defineProps<{
  headers: string[];
  data: any[];
}>();
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="border-b border-slate-100">
          <th v-for="header in headers" :key="header" class="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
            {{ header }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-50">
        <tr v-for="(row, i) in data" :key="i" class="hover:bg-slate-50 transition-colors">
          <td v-for="(value, key) in row" :key="key" class="px-4 py-4 text-sm text-slate-600">
            {{ value }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
