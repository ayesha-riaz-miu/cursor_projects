import { createRouter, createWebHistory } from 'vue-router'
import { getSession } from '../lib/supabase'
import { supabase } from '../lib/supabase'

const DASHBOARD_ROLE = ['doctor', 'admin']

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/dashboard',
    component: () => import('../views/DashboardLayout.vue'),
    meta: { requiresAuth: true, requiresRole: DASHBOARD_ROLE },
    children: [
      {
        path: '',
        name: 'DashboardOverview',
        component: () => import('../views/DashboardOverview.vue'),
      },
      {
        path: 'overview',
        redirect: { name: 'DashboardOverview' },
      },
      {
        path: 'branding',
        name: 'DashboardBranding',
        component: () => import('../views/DashboardBranding.vue'),
      },
      {
        path: 'notifications',
        name: 'DashboardNotifications',
        component: () => import('../views/DashboardNotifications.vue'),
      },
      {
        path: 'share-link',
        name: 'DashboardShareLink',
        component: () => import('../views/DashboardShareLink.vue'),
      },
      {
        path: 'submissions',
        name: 'DashboardSubmissions',
        component: () => import('../views/DashboardSubmissions.vue'),
      },
      {
        path: 'submissions/:id',
        name: 'SubmissionDetail',
        component: () => import('../views/SubmissionDetail.vue'),
      },
    ],
  },
  {
    path: '/form/:ownerId',
    name: 'PublicForm',
    component: () => import('../views/PublicFormView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/access-denied',
    name: 'AccessDenied',
    component: () => import('../views/AccessDeniedView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    redirect: '/login',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, _from, next) => {
  const requiresAuth = to.meta.requiresAuth
  const requiresRole = to.meta.requiresRole || []

  let user = null
  let profile = null
  try {
    const session = await getSession()
    user = session?.user ?? null
    if (user && requiresRole.length > 0) {
      let { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()
      if (!error && data) {
        profile = data
      } else if (user && !profile) {
        // No profile yet — create current user's profile only (via RPC, avoids duplicates)
        await supabase.rpc('sync_profiles_from_auth')
        const res = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
        if (!res.error && res.data) profile = res.data
      }
    }
  } catch {
    user = null
    profile = null
  }

  if (requiresAuth && !user) {
    next({ name: 'Login' })
    return
  }
  if (requiresAuth && requiresRole.length > 0) {
    const role = profile?.role
    if (!role || !requiresRole.includes(role)) {
      next({ name: 'AccessDenied' })
      return
    }
  }
  if (!requiresAuth && user && to.name === 'Login') {
    next({ name: 'DashboardOverview' })
    return
  }
  next()
})

export default router
