<script setup lang="ts">
const props = withDefaults(defineProps<{
  title?: string;
  variant?: 'white' | 'blue' | 'indigo' | 'sky';
}>(), {
  variant: 'white'
});

const variantClasses = {
  white: 'bg-white border-slate-100',
  blue: 'bg-blue-50/50 border-blue-100',
  indigo: 'bg-indigo-50/50 border-indigo-100',
  sky: 'bg-sky-50/50 border-sky-100'
};

const patternClasses = {
  white: 'text-blue-200',
  blue: 'text-blue-300',
  indigo: 'text-indigo-300',
  sky: 'text-sky-300'
};

const circle1Classes = {
  white: 'text-blue-500',
  blue: 'text-blue-600',
  indigo: 'text-indigo-600',
  sky: 'text-sky-600'
};

const circle2Classes = {
  white: 'text-indigo-500',
  blue: 'text-indigo-600',
  indigo: 'text-indigo-700',
  sky: 'text-sky-700'
};
</script>

<template>
  <div :class="[variantClasses[variant], 'rounded-[2.5rem] shadow-premium border overflow-hidden transition-all hover:shadow-hover relative group/card']">
    <!-- Subtle Geometric Background -->
    <div class="absolute inset-0 opacity-[0.08] pointer-events-none overflow-hidden">
      <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" stroke-width="0.5"/>
          </pattern>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:currentColor;stop-opacity:1" />
            <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.3" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" :class="patternClasses[variant]" />
        <circle cx="90" cy="10" r="30" fill="url(#grad)" :class="circle1Classes[variant]" />
        <circle cx="10" cy="90" r="40" fill="url(#grad)" :class="circle2Classes[variant]" />
      </svg>
    </div>

    <div v-if="title" class="px-8 py-6 border-b border-slate-50 relative z-10">
      <h3 class="font-bold text-slate-800 tracking-tight">{{ title }}</h3>
    </div>
    <div class="p-8 relative z-10">
      <slot />
    </div>
  </div>
</template>
