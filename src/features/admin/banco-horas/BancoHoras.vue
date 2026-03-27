<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  History,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  Minus,
  Hourglass,
  ArrowRight
} from 'lucide-vue-next';
import { Motion } from '@motionone/vue';

// Mock data for the hours bank
const totalBalance = ref(12.5); // Hours
const pendingValidation = ref(2.5); // Hours
const expiringSoon = ref(4.0); // Hours expiring in 15 days
const expirationDate = '2026-04-15';

const movements = ref([
  {
    id: 1,
    date: '2026-03-24',
    type: 'entry',
    amount: 2.5,
    reason: 'Exceso de jornada (Proyecto X)',
    status: 'validated',
    clockInId: 'CI-12345'
  },
  {
    id: 2,
    date: '2026-03-20',
    type: 'exit',
    amount: 1.5,
    reason: 'Salida anticipada (Cita médica)',
    status: 'validated'
  },
  {
    id: 3,
    date: '2026-03-18',
    type: 'entry',
    amount: 2.5,
    reason: 'Horas extra formación',
    status: 'pending'
  },
  {
    id: 4,
    date: '2026-03-15',
    type: 'entry',
    amount: 1.0,
    reason: 'Soporte fuera de horario',
    status: 'validated',
    clockInId: 'CI-12340'
  },
  {
    id: 5,
    date: '2026-03-10',
    type: 'exit',
    amount: 4.0,
    reason: 'Compensación tarde libre',
    status: 'validated'
  }
]);

// Helper to format hours to "Xh Ym"
const formatHours = (hours: number, showSign = true) => {
  const h = Math.floor(Math.abs(hours));
  const m = Math.round((Math.abs(hours) - h) * 60);
  const sign = hours < 0 ? '-' : (showSign ? '+' : '');
  return `${sign}${h}h ${m > 0 ? m + 'm' : ''}`;
};

// Convert hours to days (assuming 8h workday)
const hoursToDays = computed(() => {
  const days = totalBalance.value / 8;
  if (days === 1) return '1 día de descanso';
  if (days === 1.5) return '1 día y medio de descanso';
  if (days % 1 === 0) return `${days} días de descanso`;
  return `${days.toFixed(1)} días de descanso`;
});

// Gauge color based on balance
const gaugeColor = computed(() => {
  if (totalBalance.value > 0) return 'text-emerald-500';
  if (totalBalance.value < 0) return 'text-rose-500';
  return 'text-slate-400';
});

const gaugeBg = computed(() => {
  if (totalBalance.value > 0) return 'bg-emerald-500/10';
  if (totalBalance.value < 0) return 'bg-rose-500/10';
  return 'bg-slate-100';
});

// Modal state
const isRedeemModalOpen = ref(false);
const selectedRedeemHours = ref(2);
const redeemReason = ref('');
const selectedDate = ref(new Date().toISOString().split('T')[0]);

// Mini calendar logic
const currentMonth = ref(new Date());
const daysInMonth = computed(() => {
  const year = currentMonth.value.getFullYear();
  const month = currentMonth.value.getMonth();
  const date = new Date(year, month, 1);
  const days = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
});

const monthName = computed(() => {
  return currentMonth.value.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
});

const prevMonth = () => {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() - 1, 1);
};

const nextMonth = () => {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + 1, 1);
};

const isSelected = (date: Date) => {
  return date.toISOString().split('T')[0] === selectedDate.value;
};

const selectDate = (date: Date) => {
  selectedDate.value = date.toISOString().split('T')[0];
};

const openRedeemModal = () => {
  isRedeemModalOpen.value = true;
};

const closeRedeemModal = () => {
  isRedeemModalOpen.value = false;
};

const handleRedeem = () => {
  // Logic to handle redemption
  console.log('Redeeming:', selectedRedeemHours.value, redeemReason.value, selectedDate.value);
  closeRedeemModal();
};

</script>

<template>
  <div class="p-6 max-w-7xl mx-auto space-y-8">
    <!-- Header Section -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Banco de Horas</h1>
        <p class="text-slate-500 mt-1">Gestiona tu tiempo extra y canjéalo por descanso.</p>
      </div>
      
      <div class="flex items-center gap-3">
        <button 
          @click="openRedeemModal"
          class="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Minus class="w-4 h-4" />
          Canjear Horas
        </button>
        <button class="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors shadow-sm">
          <Plus class="w-4 h-4" />
          Registrar Extra
        </button>
      </div>
    </div>

    <!-- Main Dashboard Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- The "Hucha" Widget -->
      <Motion 
        :initial="{ opacity: 0, y: 20 }"
        :animate="{ opacity: 1, y: 0 }"
        class="lg:col-span-1 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center text-center relative overflow-hidden"
      >
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500" v-if="totalBalance > 0"></div>
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-400 to-orange-500" v-else-if="totalBalance < 0"></div>

        <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Tu Saldo Vivo</h3>
        
        <!-- Gauge Circle -->
        <div class="relative w-48 h-48 flex items-center justify-center">
          <svg class="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              stroke-width="12"
              fill="transparent"
              class="text-slate-100"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              stroke-width="12"
              fill="transparent"
              stroke-dasharray="552.92"
              :stroke-dashoffset="552.92 * (1 - Math.min(Math.abs(totalBalance) / 40, 1))"
              stroke-linecap="round"
              :class="gaugeColor"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-4xl font-bold text-slate-900">{{ formatHours(totalBalance, false) }}</span>
            <span class="text-xs font-medium text-slate-400 mt-1">de 40h máx.</span>
          </div>
        </div>

        <div class="mt-8 space-y-2">
          <p class="text-lg font-medium text-slate-700">
            Tienes <span class="text-indigo-600 font-bold">{{ formatHours(totalBalance, false) }}</span>, lo que equivale a <span class="text-indigo-600 font-bold">{{ hoursToDays }}</span>.
          </p>
          <p class="text-sm text-slate-500 px-4">
            Este tiempo se puede disfrutar como días libres o salidas anticipadas previo acuerdo.
          </p>
        </div>

        <!-- Pending Validation Badge -->
        <div v-if="pendingValidation > 0" class="mt-6 flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full text-xs font-semibold border border-amber-100">
          <Clock class="w-3 h-3" />
          {{ formatHours(pendingValidation) }} pendientes de validar
        </div>
      </Motion>

      <!-- Expiration & Stats -->
      <div class="lg:col-span-2 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Expiration Card -->
          <Motion 
            :initial="{ opacity: 0, x: 20 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ delay: 0.1 }"
            class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="p-3 bg-orange-50 rounded-2xl text-orange-600">
                <Hourglass class="w-6 h-6" />
              </div>
              <div class="text-right">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Próxima Caducidad</span>
                <p class="text-lg font-bold text-slate-900">{{ expirationDate }}</p>
              </div>
            </div>
            
            <div class="space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-slate-500">Horas en riesgo</span>
                <span class="font-bold text-orange-600">{{ formatHours(expiringSoon) }}</span>
              </div>
              <!-- Progress Bar -->
              <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                <Motion 
                  :initial="{ width: 0 }"
                  :animate="{ width: '75%' }"
                  class="h-full bg-orange-500"
                ></Motion>
              </div>
              <p class="text-xs text-slate-400 italic">
                ¡Atención! Tienes horas que caducan en 15 días. ¡Solicita una tarde libre!
              </p>
            </div>
          </Motion>

          <!-- Quick Stats -->
          <Motion 
            :initial="{ opacity: 0, x: 20 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ delay: 0.2 }"
            class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                <TrendingUp class="w-6 h-6" />
              </div>
              <div class="text-right">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Este Mes</span>
                <p class="text-lg font-bold text-slate-900">+5h 30m</p>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mt-6">
              <div class="p-3 bg-slate-50 rounded-2xl">
                <span class="block text-[10px] font-bold text-slate-400 uppercase">Generadas</span>
                <span class="text-sm font-bold text-emerald-600">+8h 00m</span>
              </div>
              <div class="p-3 bg-slate-50 rounded-2xl">
                <span class="block text-[10px] font-bold text-slate-400 uppercase">Consumidas</span>
                <span class="text-sm font-bold text-slate-600">-2h 30m</span>
              </div>
            </div>
          </Motion>
        </div>

        <!-- Extracto Bancario (Timeline) -->
        <Motion 
          :initial="{ opacity: 0, y: 20 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.3 }"
          class="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
        >
          <div class="p-6 border-b border-slate-50 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <History class="w-5 h-5 text-slate-400" />
              <h3 class="font-bold text-slate-900">Extracto de Movimientos</h3>
            </div>
            <button class="text-xs font-bold text-indigo-600 hover:underline">Ver todo el historial</button>
          </div>

          <div class="p-6">
            <div class="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              <div v-for="move in movements" :key="move.id" class="relative flex items-start gap-6 group">
                <!-- Dot -->
                <div 
                  class="mt-1.5 w-10 h-10 rounded-full border-4 border-white shadow-sm flex items-center justify-center shrink-0 z-10 transition-transform group-hover:scale-110"
                  :class="move.type === 'entry' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'"
                >
                  <Plus v-if="move.type === 'entry'" class="w-4 h-4" />
                  <Minus v-else class="w-4 h-4" />
                </div>

                <!-- Content -->
                <div class="flex-1 bg-slate-50/50 rounded-2xl p-4 border border-transparent hover:border-slate-200 hover:bg-white transition-all">
                  <div class="flex items-start justify-between mb-1">
                    <span class="text-xs font-bold text-slate-400">{{ move.date }}</span>
                    <span 
                      class="text-sm font-bold"
                      :class="move.type === 'entry' ? 'text-emerald-600' : 'text-slate-600'"
                    >
                      {{ move.type === 'entry' ? '+' : '-' }}{{ move.amount.toFixed(1) }}h
                    </span>
                  </div>
                  <p class="text-sm font-semibold text-slate-800">{{ move.reason }}</p>
                  
                  <div class="mt-3 flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span v-if="move.status === 'pending'" class="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                        <Clock class="w-2.5 h-2.5" />
                        PENDIENTE
                      </span>
                      <span v-else class="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 class="w-2.5 h-2.5" />
                        VALIDADO
                      </span>
                    </div>
                    
                    <button 
                      v-if="move.clockInId"
                      class="flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                    >
                      Ver fichaje
                      <ArrowRight class="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Motion>
      </div>
    </div>

    <!-- Info Footer -->
    <div class="bg-indigo-50 rounded-2xl p-4 flex items-start gap-3 border border-indigo-100">
      <Info class="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
      <div class="text-sm text-indigo-900/80">
        <p class="font-bold text-indigo-900">Política de Flexibilidad</p>
        <p>Las horas acumuladas deben ser compensadas preferiblemente dentro del trimestre natural. El saldo máximo permitido es de 40 horas. Consulta el convenio para más detalles sobre la compensación económica.</p>
      </div>
    </div>

    <!-- Redeem Modal (Simplified) -->
    <div v-if="isRedeemModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <Motion 
        :initial="{ opacity: 0, scale: 0.95 }"
        :animate="{ opacity: 1, scale: 1 }"
        class="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
      >
        <div class="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 class="text-xl font-bold text-slate-900">Canjear Horas</h3>
          <button @click="closeRedeemModal" class="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X class="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div class="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div class="bg-indigo-50 rounded-2xl p-4 text-center">
            <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider">Saldo Disponible</span>
            <p class="text-3xl font-bold text-indigo-600">{{ formatHours(totalBalance, false) }}</p>
          </div>

          <div class="space-y-4">
            <!-- Mini Calendar -->
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Selecciona la fecha</label>
              <div class="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-sm font-bold text-slate-900 capitalize">{{ monthName }}</span>
                  <div class="flex gap-1">
                    <button @click="prevMonth" class="p-1 hover:bg-white rounded-lg transition-colors"><ChevronLeft class="w-4 h-4 text-slate-400" /></button>
                    <button @click="nextMonth" class="p-1 hover:bg-white rounded-lg transition-colors"><ChevronRight class="w-4 h-4 text-slate-400" /></button>
                  </div>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center mb-2">
                  <span v-for="d in ['L', 'M', 'X', 'J', 'V', 'S', 'D']" :key="d" class="text-[10px] font-bold text-slate-400">{{ d }}</span>
                </div>
                <div class="grid grid-cols-7 gap-1">
                  <button 
                    v-for="date in daysInMonth" 
                    :key="date.getTime()"
                    @click="selectDate(date)"
                    class="aspect-square flex items-center justify-center text-xs rounded-lg transition-all"
                    :class="isSelected(date) ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-200' : 'hover:bg-white text-slate-600'"
                  >
                    {{ date.getDate() }}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">¿Cuántas horas quieres retirar?</label>
              <div class="flex items-center gap-4">
                <button 
                  @click="selectedRedeemHours = Math.max(0.5, selectedRedeemHours - 0.5)"
                  class="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-xl hover:bg-slate-200"
                >
                  <Minus class="w-4 h-4" />
                </button>
                <div class="flex-1 text-center text-2xl font-bold text-slate-900">
                  {{ selectedRedeemHours }}h
                </div>
                <button 
                  @click="selectedRedeemHours = Math.min(totalBalance, selectedRedeemHours + 0.5)"
                  class="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-xl hover:bg-slate-200"
                >
                  <Plus class="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2">Motivo</label>
              <textarea 
                v-model="redeemReason"
                rows="2"
                class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="Ej: Salida anticipada para cita médica..."
              ></textarea>
            </div>

            <div class="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
              <div class="text-sm">
                <span class="text-slate-500">Se descontarán </span>
                <span class="font-bold text-rose-600">{{ selectedRedeemHours }}h</span>
              </div>
              <div class="text-sm">
                <span class="text-slate-500">Saldo restante: </span>
                <span class="font-bold text-emerald-600">{{ formatHours(totalBalance - selectedRedeemHours, false) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 bg-slate-50 flex gap-3">
          <button 
            @click="closeRedeemModal"
            class="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-100 transition-colors"
          >
            Cancelar
          </button>
          <button 
            @click="handleRedeem"
            class="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            Enviar Solicitud
          </button>
        </div>
      </Motion>
    </div>
  </div>
</template>

<style scoped>
.before\:ml-5::before {
  left: 20px;
}
</style>
