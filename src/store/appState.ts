import { reactive, readonly } from 'vue';

export enum UserRole {
  EMPLOYEE = 'Empleado',
  MANAGER = 'Manager',
  HR = 'RRHH',
  ADMIN = 'Administrador'
}

interface Task {
  id: number;
  title: string;
  priority: 'Baja' | 'Media' | 'Alta';
  dueDate: string;
}

interface Shift {
  id: number;
  start: number; // 0-24
  end: number;   // 0-24
  type: 'work' | 'pause';
}

interface UserTimeRecord {
  id: number;
  name: string;
  avatar: string;
  shifts: Shift[];
  overtime?: number;
  status?: 'validado' | 'pendiente' | 'incidencia';
}

interface DailyRecord {
  date: string;
  totalSeconds: number;
  shifts: Shift[];
  status: 'validado' | 'pendiente' | 'incidencia';
  overtime: number;
}

interface Notification {
  id: number;
  title: string;
  description: string;
  date: string;
  type?: 'info' | 'success' | 'warning' | 'error';
}

interface AppState {
  currentRole: UserRole;
  isSidebarOpen: boolean;
  isSidebarCollapsed: boolean;
  isClockedIn: boolean;
  isPaused: boolean;
  secondsToday: number;
  tasks: Task[];
  notifications: Notification[];
  whosIn: { id: number; name: string; status: string; avatar: string }[];
  user: {
    name: string;
    email: string;
    avatar: string;
    targetHours: number;
    history: DailyRecord[];
  };
  allUsersTimeRecords: UserTimeRecord[];
}

const state = reactive<AppState>({
  currentRole: null as any,
  isSidebarOpen: true,
  isSidebarCollapsed: false,
  isClockedIn: false,
  isPaused: false,
  secondsToday: 22500, // 6h 15m base
  tasks: [
    { id: 1, title: 'Revisar nómina Marzo', priority: 'Alta', dueDate: 'Hoy' },
    { id: 2, title: 'Completar curso PRL', priority: 'Media', dueDate: 'Mañana' },
    { id: 3, title: 'Firmar contrato anexo', priority: 'Alta', dueDate: '26 Mar' },
    { id: 4, title: 'Actualizar perfil', priority: 'Baja', dueDate: '30 Mar' },
  ],
  notifications: [
    { id: 1, title: 'Rellenar contrato', description: 'Tienes pendiente firmar tu contrato laboral.', date: 'Hoy' },
    { id: 2, title: 'Curso de Seguridad', description: 'Finaliza el curso de seguridad antes del viernes.', date: 'Mañana' },
    { id: 3, title: 'Reunión de equipo', description: 'Reunión semanal de seguimiento.', date: '25 Mar' },
  ],
  whosIn: [
    { id: 1, name: 'Carlos Ruiz', status: 'Trabajando', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos' },
    { id: 2, name: 'Elena Gómez', status: 'En Pausa', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena' },
    { id: 3, name: 'Marcos Sanz', status: 'Trabajando', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcos' },
    { id: 4, name: 'Ana Belén', status: 'Ausente', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana' },
  ],
  user: {
    name: 'Laura García',
    email: 'laura.garcia@empresa.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Laura',
    targetHours: 8,
    history: [
      { 
        date: '2026-03-24', 
        totalSeconds: 28800 + 3600, // 8h + 1h extra
        shifts: [
          { id: 1, start: 9, end: 14, type: 'work' },
          { id: 2, start: 14, end: 15, type: 'pause' },
          { id: 3, start: 15, end: 19, type: 'work' },
        ],
        status: 'validado',
        overtime: 1
      },
      { 
        date: '2026-03-23', 
        totalSeconds: 28800 - 1800, // 7.5h
        shifts: [
          { id: 1, start: 9, end: 13, type: 'work' },
          { id: 2, start: 13, end: 14, type: 'pause' },
          { id: 3, start: 14, end: 17.5, type: 'work' },
        ],
        status: 'incidencia',
        overtime: -0.5
      },
      { 
        date: '2026-03-20', 
        totalSeconds: 28800, // 8h
        shifts: [
          { id: 1, start: 9, end: 14, type: 'work' },
          { id: 2, start: 14, end: 15, type: 'pause' },
          { id: 3, start: 15, end: 18, type: 'work' },
        ],
        status: 'validado',
        overtime: 0
      }
    ]
  },
  allUsersTimeRecords: [
    {
      id: 1,
      name: 'Carlos Ruiz',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
      overtime: 2.5,
      status: 'validado',
      shifts: [
        { id: 1, start: 9, end: 11, type: 'work' },
        { id: 2, start: 11, end: 11.5, type: 'pause' },
        { id: 3, start: 11.5, end: 14, type: 'work' },
      ]
    },
    {
      id: 2,
      name: 'Elena Gómez',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
      overtime: 0,
      status: 'pendiente',
      shifts: [
        { id: 1, start: 8, end: 12, type: 'work' },
        { id: 2, start: 12, end: 13, type: 'pause' },
        { id: 3, start: 13, end: 17, type: 'work' },
      ]
    }
  ]
});

export const useAppState = () => {
  const setRole = (role: UserRole) => {
    state.currentRole = role;
  };

  const toggleSidebar = () => {
    state.isSidebarOpen = !state.isSidebarOpen;
  };

  const toggleSidebarCollapse = () => {
    state.isSidebarCollapsed = !state.isSidebarCollapsed;
  };

  const setClockIn = (value: boolean) => {
    state.isClockedIn = value;
    if (value) {
      state.isPaused = false;
      startGlobalTimer();
    } else {
      stopGlobalTimer();
    }
  };

  const setPaused = (value: boolean) => {
    state.isPaused = value;
  };

  let globalTimer: any = null;

  const startGlobalTimer = () => {
    if (globalTimer) return;
    globalTimer = setInterval(() => {
      if (!state.isPaused) {
        incrementSeconds();
      }
    }, 1000);
  };

  const stopGlobalTimer = () => {
    if (globalTimer) {
      clearInterval(globalTimer);
      globalTimer = null;
    }
  };

  const incrementSeconds = () => {
    if (typeof state.secondsToday !== 'number') {
      state.secondsToday = 0;
    }
    state.secondsToday++;
  };

  const init = () => {
    if (state.isClockedIn) {
      startGlobalTimer();
    }
  };

  const updateTimeRecord = (record: any) => {
    const index = state.allUsersTimeRecords.findIndex(r => r.id === record.id);
    if (index !== -1) {
      state.allUsersTimeRecords[index] = record;
    }
  };

  const validateRecord = (recordId: number, status: 'validado' | 'pendiente' | 'incidencia') => {
    const record = state.allUsersTimeRecords.find(r => r.id === recordId);
    if (record) {
      record.status = status;
    }
  };

  const calculateOvertime = (totalSeconds: number, targetHours: number = 8) => {
    const targetSeconds = targetHours * 3600;
    return Math.max(0, (totalSeconds - targetSeconds) / 3600);
  };

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = state.notifications.length > 0 ? Math.max(...state.notifications.map(n => n.id)) + 1 : 1;
    state.notifications.unshift({ ...notification, id });
  };

  const removeNotification = (id: number) => {
    const index = state.notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      state.notifications.splice(index, 1);
    }
  };

  return {
    state: readonly(state),
    init,
    setRole,
    toggleSidebar,
    toggleSidebarCollapse,
    setClockIn,
    setPaused,
    incrementSeconds,
    startGlobalTimer,
    stopGlobalTimer,
    updateTimeRecord,
    validateRecord,
    calculateOvertime,
    addNotification,
    removeNotification
  };
};
