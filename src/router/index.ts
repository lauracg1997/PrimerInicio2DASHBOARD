import { createRouter, createWebHistory } from 'vue-router';
import PlaceholderView from '@/components/common/PlaceholderView.vue';
import LoginView from '@/features/auth/LoginView.vue';
import MainLayout from '@/layouts/MainLayout.vue';
import { useAppState } from '@/store/appState';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView
  },
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/features/admin/dashboard/Dashboard.vue')
      },
      {
        path: 'perfil',
        name: 'perfil',
        component: () => import('@/features/admin/perfil/MiPerfil.vue')
      },
      {
        path: 'documentos',
        name: 'documentos',
        component: PlaceholderView
      },
      {
        path: 'foro',
        name: 'foro',
        component: PlaceholderView
      },
      {
        path: 'contratos',
        name: 'contratos',
        component: PlaceholderView
      },
      {
        path: 'cursos',
        name: 'cursos',
        component: PlaceholderView
      },
      {
        path: 'certificados',
        name: 'certificados',
        component: PlaceholderView
      },
      {
        path: 'solicitudes',
        name: 'solicitudes',
        component: () => import('@/features/admin/solicitudes/Solicitudes.vue')
      },
      {
        path: 'solicitudes/:id/comentario',
        name: 'solicitudes-comentario',
        component: PlaceholderView
      },
      {
        path: 'tareas',
        name: 'tareas',
        component: () => import('@/features/admin/tareas/Tareas.vue')
      },
      {
        path: 'fichajes',
        name: 'fichajes',
        component: () => import('@/features/admin/fichajes/Fichajes.vue')
      },
      {
        path: 'banco-horas',
        name: 'banco-horas',
        component: () => import('@/features/admin/banco-horas/BancoHoras.vue')
      },
      {
        path: 'bienestar',
        name: 'bienestar',
        component: () => import('@/features/admin/banco-horas/BancoHoras.vue')
      },
      {
        path: 'ausencias',
        name: 'ausencias',
        component: () => import('@/features/admin/ausencias/AusenciasVacaciones.vue')
      },
      {
        path: 'horarios-turnos',
        name: 'horarios-turnos',
        component: () => import('@/features/admin/horarios-turnos/HorariosTurnos.vue')
      },
      {
        path: 'empleados',
        name: 'empleados',
        component: () => import('@/features/admin/empleados/Empleados.vue')
      },
      {
        path: 'organigrama',
        name: 'organigrama',
        component: PlaceholderView
      },
      {
        path: 'incidencias',
        name: 'incidencias',
        component: PlaceholderView
      },
      {
        path: 'reclutamiento',
        name: 'reclutamiento',
        component: PlaceholderView
      },
      {
        path: 'desempeno',
        name: 'desempeno',
        component: PlaceholderView
      },
      {
        path: 'nominas',
        name: 'nominas',
        component: PlaceholderView
      },
      {
        path: 'gastos',
        name: 'gastos',
        component: PlaceholderView
      },
      {
        path: 'documentos-global',
        name: 'documentos-global',
        component: PlaceholderView
      },
      {
        path: 'prl',
        name: 'prl',
        component: PlaceholderView
      },
      {
        path: 'comunicacion',
        name: 'comunicacion',
        component: PlaceholderView
      },
      {
        path: 'clima',
        name: 'clima',
        component: PlaceholderView
      },
      {
        path: 'informes',
        name: 'informes',
        component: PlaceholderView
      },
      {
        path: 'configuracion',
        name: 'configuracion',
        component: PlaceholderView
      },
      {
        path: 'permisos',
        name: 'permisos',
        component: PlaceholderView
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Redirección simple si no hay rol (para la demo)
router.beforeEach((to, from, next) => {
  const { state } = useAppState();
  if (to.name !== 'login' && !state.currentRole) {
    next({ name: 'login' });
  } else {
    next();
  }
});

export default router;
