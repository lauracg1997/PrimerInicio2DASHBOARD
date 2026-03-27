<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  light?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  showText: true,
  light: false
});

const sizes = {
  sm: { icon: 'h-6 w-6', text: 'text-lg' },
  md: { icon: 'h-8 w-8', text: 'text-xl' },
  lg: { icon: 'h-12 w-12', text: 'text-3xl' }
};
</script>

<template>
  <div class="flex items-center gap-2 select-none">
    <!-- Icon -->
    <div 
      :class="[
        sizes[props.size].icon,
        'relative flex items-center justify-center rounded-lg overflow-hidden shrink-0 transition-transform hover:scale-105 duration-300',
        props.light ? 'bg-white/10' : 'bg-blue-500'
      ]"
    >
      <!-- Wavy background pattern -->
      <svg class="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 20 Q 25 10 50 20 T 100 20 V 100 H 0 Z" :fill="props.light ? 'white' : 'white'" />
        <path d="M0 40 Q 25 30 50 40 T 100 40 V 100 H 0 Z" :fill="props.light ? 'white' : 'white'" />
        <path d="M0 60 Q 25 50 50 60 T 100 60 V 100 H 0 Z" :fill="props.light ? 'white' : 'white'" />
      </svg>
      
      <!-- Person Icon -->
      <svg 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        stroke-width="2.5" 
        stroke-linecap="round" 
        stroke-linejoin="round" 
        :class="[props.light ? 'text-white' : 'text-white', 'relative z-10 w-3/5 h-3/5']"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </div>

    <!-- Text -->
    <span 
      v-if="props.showText"
      :class="[
        sizes[props.size].text,
        'font-bold tracking-tight transition-colors duration-300',
        props.light ? 'text-white' : 'text-gray-900'
      ]"
    >
      talention<span class="text-blue-500">HR</span>
    </span>
  </div>
</template>
