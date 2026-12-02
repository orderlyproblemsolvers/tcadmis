<template>
  <div class="admin-shell flex h-dvh overflow-hidden bg-gray-50 font-sans">
    <!-- Skip link for keyboard users -->
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[var(--brand)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      Skip to main content
    </a>

    <!-- Mobile Top Bar -->
    <header class="mobile-bar fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 text-white md:hidden">
      <NuxtLink to="/admin/dashboard" class="press flex min-h-[44px] items-center gap-3 rounded-lg pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        <img src="/img/logo.png" alt="TCAD Logo" class="h-8 w-8 rounded-md bg-white object-contain p-0.5 shadow-xs" />
        <span class="text-base font-semibold tracking-tight">Admin Portal</span>
      </NuxtLink>

      <button
        type="button"
        class="press flex h-11 w-11 items-center justify-center rounded-xl text-white/90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        :aria-expanded="isSidebarOpen"
        aria-controls="admin-sidebar"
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
      id="admin-sidebar"
      aria-label="Admin navigation"
      class="sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--brand)] text-white shadow-2xl md:z-30 md:translate-x-0 md:shadow-none"
      :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Brand Header -->
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <NuxtLink
          to="/admin/dashboard"
          class="press flex min-h-[44px] items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          @click="closeMobileMenu"
        >
          <img src="/img/logo.png" alt="TCAD Logo" class="h-8 w-8 rounded-md bg-white object-contain p-0.5 shadow-xs" />
          <span class="text-base font-semibold tracking-tight">Admin Portal</span>
        </NuxtLink>

        <button
          type="button"
          class="press -mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
          aria-label="Close navigation menu"
          @click="closeMobileMenu"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="custom-scrollbar flex-1 overflow-y-auto px-3 py-5">
        <p class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Main menu</p>

        <ul class="space-y-1">
          <li v-for="item in navItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              active-class="is-active"
              class="nav-item press"
              @click="closeMobileMenu"
            >
              <svg class="h-5 w-5 shrink-0 opacity-80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="item.icon" />
              </svg>
              <span class="truncate">{{ item.label }}</span>
            </NuxtLink>
          </li>
        </ul>

        <div class="my-4 border-t border-white/10"></div>

        <!-- Manage Classes Accordion -->
        <div>
          <button
            type="button"
            class="nav-item press w-full justify-between"
            :class="isClassesOpen && 'bg-white/5 text-white'"
            :aria-expanded="isClassesOpen"
            aria-controls="sidebar-classes-list"
            @click="isClassesOpen = !isClassesOpen"
          >
            <span class="flex items-center gap-3">
              <svg class="h-5 w-5 shrink-0 opacity-80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.academic" />
              </svg>
              <span>Manage classes</span>
            </span>
            <svg
              class="h-4 w-4 shrink-0 text-white/60 transition-transform duration-200"
              :class="isClassesOpen && 'rotate-180'"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path :d="icons.chevronDown" />
            </svg>
          </button>

          <div
            id="sidebar-classes-list"
            class="accordion-body"
            :class="isClassesOpen && 'is-open'"
          >
            <div class="overflow-hidden">
              <div class="mt-1 space-y-0.5 pl-3">
                <p v-if="classes.length === 0" class="px-4 py-2 text-xs text-white/45">
                  No classes found
                </p>

                <NuxtLink
                  v-for="cls in classes"
                  :key="cls.class_name"
                  :to="`/admin/classes/${encodeURIComponent(cls.class_name)}`"
                  active-class="is-active"
                  class="sub-nav-item press"
                  @click="closeMobileMenu"
                >
                  <span class="truncate">{{ cls.class_name }}</span>
                  <span
                    v-if="cls.student_count !== undefined"
                    class="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/75"
                  >
                    {{ Number(cls.student_count || 0) }}
                  </span>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Footer / Sign Out -->
      <div class="sidebar-footer shrink-0 border-t border-white/10 bg-[#07022e] p-3">
        <button
          type="button"
          class="press flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          @click="logout"
        >
          <svg class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.logout" />
          </svg>
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main id="main-content" class="flex-1 overflow-y-auto bg-gray-50 pt-16 md:ml-64 md:pt-0">
      <slot />
    </main>
  </div>
</template>

<script setup>
const { clear } = useUserSession()
const router = useRouter()
const route = useRoute()

const icons = {
  menu: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5',
  dashboard: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
  insights: 'M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6zM13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z',
  register: 'M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z',
  key: 'M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z',
  staff: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  academic: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
  chevronDown: 'M19 9l-7 7-7-7',
  logout: 'M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9'
}

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: icons.dashboard },
  { to: '/admin/insights', label: 'Insights', icon: icons.insights },
  { to: '/admin/register', label: 'Registration', icon: icons.register },
  { to: '/admin/access-directory', label: 'Access PINs', icon: icons.key },
  { to: '/admin/staff', label: 'All Staff', icon: icons.staff }
]

// --- State ---
const isClassesOpen = ref(true)
const isSidebarOpen = ref(false)

const closeMobileMenu = () => {
  isSidebarOpen.value = false
}

// Auto-close mobile drawer on route change
watch(() => route.fullPath, () => {
  isSidebarOpen.value = false
})

// Keyboard Escape support
const onKeydown = (e) => {
  if (e.key === 'Escape' && isSidebarOpen.value) closeMobileMenu()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// --- Data ---
const { data } = await useFetch('/api/admin/dashboard-stats', { key: 'sidebar-stats' })
const classes = computed(() => data.value?.classes || [])

const logout = async () => {
  await clear()
  router.push('/login')
}
</script>

<style scoped>
/* ---------- Tokens ---------- */
.admin-shell {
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

/* ---------- Sidebar & Scrim ---------- */
.sidebar {
  transition: transform 320ms var(--ease-out);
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

.sub-nav-item {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: 0.65rem;
  border-left: 1px solid rgb(255 255 255 / 0.14);
  padding: 0 0.75rem 0 1rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: rgb(255 255 255 / 0.68);
}
.sub-nav-item:hover {
  background: rgb(255 255 255 / 0.07);
  color: #fff;
}
.sub-nav-item.is-active {
  border-left: 2px solid #60a5fa;
  background: rgb(96 165 250 / 0.16);
  color: #fff;
  font-weight: 600;
}
.sub-nav-item:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: -2px;
}

/* ---------- Accordion ---------- */
.accordion-body {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms var(--ease-out);
}
.accordion-body.is-open {
  grid-template-rows: 1fr;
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
  .sidebar, .accordion-body { transition: none; }
  .press:active:not(:disabled) { transform: none; }
  .fade-enter-active, .fade-leave-active { transition: opacity 150ms ease; }
}
@media (prefers-reduced-transparency: reduce) {
  .mobile-bar { background: #09033b; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .scrim { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
</style>