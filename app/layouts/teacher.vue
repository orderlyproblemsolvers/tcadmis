<template>
  <div class="teacher-shell flex h-dvh overflow-hidden bg-gray-50 font-sans">
    <!-- Skip link for keyboard users -->
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[var(--brand)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      Skip to main content
    </a>

    <!-- Mobile Top Bar -->
    <header class="mobile-bar fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 text-white md:hidden">
      <NuxtLink
        to="/teacher/dashboard"
        class="press flex min-h-[44px] items-center gap-3 rounded-lg pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <img src="/img/logo.png" alt="TCAD Logo" class="h-8 w-8 rounded-md bg-white object-contain p-0.5 shadow-xs" />
        <span class="text-base font-semibold tracking-tight">Teacher Portal</span>
      </NuxtLink>

      <button
        type="button"
        class="press flex h-11 w-11 items-center justify-center rounded-xl text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        :aria-expanded="isSidebarOpen"
        aria-controls="teacher-sidebar"
        aria-label="Open navigation menu"
        @click="isSidebarOpen = true"
      >
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="icons.menu" />
        </svg>
      </button>
    </header>

    <!-- Mobile Scrim -->
    <Transition name="fade">
      <div
        v-if="isSidebarOpen"
        class="scrim fixed inset-0 z-40 md:hidden"
        aria-hidden="true"
        @click="closeMobileMenu"
      ></div>
    </Transition>

    <!-- Sidebar -->
    <aside
      id="teacher-sidebar"
      aria-label="Teacher navigation"
      class="sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--brand)] text-white shadow-2xl md:z-30 md:translate-x-0 md:shadow-none"
      :class="[
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        isCollapsed ? 'md:w-20' : 'md:w-64'
      ]"
    >
      <!-- Brand Header -->
      <div
        class="flex h-16 shrink-0 items-center border-b border-white/10 px-4"
        :class="isCollapsed ? 'justify-between md:justify-center' : 'justify-between'"
      >
        <NuxtLink
          to="/teacher/dashboard"
          class="press flex min-h-[44px] items-center gap-3 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          :class="isCollapsed && 'md:hidden'"
          @click="closeMobileMenu"
        >
          <img src="/img/logo.png" alt="TCAD Logo" class="h-8 w-8 shrink-0 rounded-md bg-white object-contain p-0.5 shadow-xs" />
          <span class="truncate text-base font-semibold tracking-tight">Teacher Portal</span>
        </NuxtLink>

        <!-- Desktop Collapse Toggle -->
        <button
          type="button"
          class="press hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
          :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          @click="toggleCollapse"
        >
          <svg
            class="h-5 w-5 transition-transform duration-200"
            :class="isCollapsed && 'rotate-180'"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path :d="icons.chevronLeft" />
          </svg>
        </button>

        <!-- Mobile Close Button -->
        <button
          type="button"
          class="press -mr-1 flex h-11 w-11 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
          aria-label="Close navigation menu"
          @click="closeMobileMenu"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="custom-scrollbar flex-1 overflow-y-auto px-3 py-5">
        <p
          class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/45"
          :class="isCollapsed && 'md:hidden'"
        >
          Workspace
        </p>

        <NuxtLink
          to="/teacher/dashboard"
          active-class="is-active"
          class="nav-item press"
          :class="isCollapsed && 'md:justify-center md:px-0'"
          :title="isCollapsed ? 'Overview' : undefined"
          @click="closeMobileMenu"
        >
          <svg class="h-5 w-5 shrink-0 opacity-80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.home" />
          </svg>
          <span :class="isCollapsed && 'md:hidden'">Overview</span>
        </NuxtLink>

        <div class="my-4 border-t border-white/10"></div>

        <p
          class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/45"
          :class="isCollapsed && 'md:hidden'"
        >
          My classes
        </p>

        <!-- Loading Skeleton -->
        <div v-if="pending" class="space-y-1.5 px-1" aria-busy="true" aria-label="Loading assigned classes">
          <div v-for="n in 3" :key="n" class="sidebar-skeleton h-10 w-full"></div>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="classes.length === 0"
          class="mx-1 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2.5 text-xs text-amber-200"
          :class="isCollapsed && 'md:hidden'"
        >
          No classes assigned yet.
        </div>

        <!-- Assigned Classes -->
        <ul v-else class="space-y-1">
          <li v-for="cls in classes" :key="cls.class_name">
            <NuxtLink
              :to="`/teacher/class/${encodeURIComponent(cls.class_name)}`"
              active-class="is-active"
              class="nav-item press"
              :class="isCollapsed ? 'md:justify-center md:px-0' : 'justify-between'"
              :title="isCollapsed ? `${cls.class_name} (${Number(cls.student_count || 0)})` : undefined"
              @click="closeMobileMenu"
            >
              <span class="flex min-w-0 items-center gap-3">
                <svg class="h-4 w-4 shrink-0 opacity-75" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.academic" />
                </svg>
                <span class="truncate" :class="isCollapsed && 'md:hidden'">{{ cls.class_name }}</span>
              </span>
              <span
                class="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/80"
                :class="isCollapsed && 'md:hidden'"
              >
                {{ Number(cls.student_count || 0) }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <!-- Footer: Profile & Sign Out -->
      <div class="sidebar-footer shrink-0 border-t border-white/10 bg-[#07022e] p-3">
        <div
          class="mb-2.5 flex items-center gap-3 rounded-xl px-2 py-1.5"
          :class="isCollapsed && 'md:justify-center md:px-0'"
          :title="isCollapsed ? (user?.full_name || 'Teacher') : undefined"
        >
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold uppercase text-white" aria-hidden="true">
            {{ userInitials }}
          </div>
          <div class="min-w-0" :class="isCollapsed && 'md:hidden'">
            <p class="truncate text-sm font-semibold text-white">{{ user?.full_name || 'Teacher' }}</p>
            <p class="text-xs text-white/55">Teacher</p>
          </div>
        </div>

        <button
          type="button"
          class="press flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          :class="isCollapsed && 'md:px-0'"
          :title="isCollapsed ? 'Sign out' : undefined"
          :aria-label="isCollapsed ? 'Sign out' : undefined"
          @click="logout"
        >
          <svg class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.logout" />
          </svg>
          <span :class="isCollapsed && 'md:hidden'">Sign out</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main
      id="main-content"
      class="main-content flex-1 overflow-y-auto bg-gray-50 pt-16 md:pt-0"
      :class="isCollapsed ? 'md:ml-20' : 'md:ml-64'"
    >
      <slot />
    </main>
  </div>
</template>

<script setup>
const { user, clear } = useUserSession()
const router = useRouter()
const route = useRoute()

const icons = {
  menu: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5',
  chevronLeft: 'M15.75 19.5L8.25 12l7.5-7.5',
  home: 'M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  academic: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
  logout: 'M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9'
}

// --- State ---
const isSidebarOpen = ref(false)
const isCollapsed = ref(false)

const closeMobileMenu = () => {
  isSidebarOpen.value = false
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('teacher-sidebar-collapsed', String(isCollapsed.value))
  }
}

// Auto-close mobile drawer on route change
watch(() => route.fullPath, () => {
  isSidebarOpen.value = false
})

// Keyboard Escape support
const onKeydown = (e) => {
  if (e.key === 'Escape' && isSidebarOpen.value) closeMobileMenu()
}

onMounted(() => {
  if (typeof localStorage !== 'undefined') {
    isCollapsed.value = localStorage.getItem('teacher-sidebar-collapsed') === 'true'
  }
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// --- Data ---
const { data, pending } = await useFetch('/api/teacher/my-classes')
const classes = computed(() => data.value?.classes || [])

const userInitials = computed(() => {
  const name = user.value?.full_name || ''
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'T'
})

const logout = async () => {
  await clear()
  router.push('/login')
}
</script>

<style scoped>
/* ---------- Tokens ---------- */
.teacher-shell {
  --brand: #09033b;
  --ease-out: cubic-bezier(0.32, 0.72, 0, 1);
}

/* ---------- Mobile Bar (Translucent) ---------- */
.mobile-bar {
  height: calc(4rem + env(safe-area-inset-top));
  padding-top: env(safe-area-inset-top);
  background: rgb(9 3 59 / 0.92);
  border-bottom: 1px solid rgb(255 255 255 / 0.12);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  backdrop-filter: blur(16px) saturate(160%);
}

/* ---------- Sidebar, Main Content & Scrim ---------- */
.sidebar {
  transition: transform 320ms var(--ease-out), width 260ms var(--ease-out);
}
.main-content {
  transition: margin-left 260ms var(--ease-out);
}
.sidebar-footer {
  padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
}

.scrim {
  background: rgb(9 3 59 / 0.5);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}
.fade-enter-active { transition: opacity 220ms ease-out; }
.fade-leave-active { transition: opacity 180ms ease-out; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ---------- Nav Items ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

.nav-item {
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 0.75rem;
  border-radius: 0.75rem;
  padding: 0 0.875rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(255 255 255 / 0.72);
}
.nav-item:hover {
  background: rgb(255 255 255 / 0.08);
  color: #fff;
}
.nav-item.is-active {
  background: rgb(255 255 255 / 0.16);
  color: #fff;
  font-weight: 600;
  box-shadow: inset 3px 0 0 #60a5fa;
}
.nav-item:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: -2px;
}

/* ---------- Sidebar Skeleton ---------- */
.sidebar-skeleton {
  border-radius: 0.75rem;
  background: linear-gradient(100deg, rgb(255 255 255 / 0.06) 30%, rgb(255 255 255 / 0.14) 50%, rgb(255 255 255 / 0.06) 70%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
@keyframes shimmer {
  from { background-position: 120% 0; }
  to { background-position: -80% 0; }
}

/* ---------- Scrollbar ---------- */
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgb(255 255 255 / 0.2);
  border-radius: 9999px;
}

/* ---------- Accessibility Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .sidebar, .main-content { transition: none; }
  .sidebar-skeleton { animation: none; }
  .press:active:not(:disabled) { transform: none; }
  .fade-enter-active, .fade-leave-active { transition: opacity 150ms ease; }
}
@media (prefers-reduced-transparency: reduce) {
  .mobile-bar { background: #09033b; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .scrim { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
</style>