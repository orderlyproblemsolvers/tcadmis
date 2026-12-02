<template>
  <div class="dashboard-page mx-auto w-full max-w-6xl p-4 pb-16 font-sans sm:p-8">
    <UiToast />

    <!-- Header -->
    <header class="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">Administration</p>
        <h1 class="display mt-1 text-3xl font-semibold text-[var(--brand)] sm:text-4xl">Academic overview</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">Manage class rosters and teacher allocations.</p>
      </div>

      <!-- View Switcher -->
      <div class="segmented self-start md:self-auto" role="tablist" aria-label="Dashboard view">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.value"
          :class="['segmented-btn', activeTab === tab.value && 'is-active']"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
          <span class="ml-1.5 rounded-full bg-gray-200/80 px-1.5 py-0.5 text-[11px] tabular-nums text-gray-700">
            {{ tab.count }}
          </span>
        </button>
      </div>
    </header>

    <!-- Load error -->
    <div
      v-if="error"
      role="alert"
      class="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span>We couldn’t load the dashboard stats. Check your connection and try again.</span>
      <button type="button" class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline" @click="refresh()">
        Retry
      </button>
    </div>

    <!-- KPI Strip -->
    <section aria-label="Key metrics" class="mb-6 grid grid-cols-2 gap-3 sm:mb-8 lg:grid-cols-4 lg:gap-4">
      <div class="stat-card">
        <p class="stat-label">Total students</p>
        <p v-if="!pending" class="stat-value text-[var(--brand)]">{{ stats.totalStudents }}</p>
        <div v-else class="skeleton mt-2 h-8 w-16"></div>
      </div>

      <div class="stat-card">
        <p class="stat-label">Active classes</p>
        <p v-if="!pending" class="stat-value text-gray-900">{{ stats.totalClasses }}</p>
        <div v-else class="skeleton mt-2 h-8 w-12"></div>
      </div>

      <div class="stat-card">
        <p class="stat-label">Teaching staff</p>
        <p v-if="!pending" class="stat-value text-gray-900">{{ stats.totalTeachers }}</p>
        <div v-else class="skeleton mt-2 h-8 w-12"></div>
      </div>

      <button
        type="button"
        class="stat-card press text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
        :class="stats.unassignedCount > 0 ? 'border-amber-200 bg-amber-50/60 hover:bg-amber-50' : 'border-emerald-200 bg-emerald-50/50'"
        @click="jumpToUnassigned"
      >
        <div class="flex items-center justify-between">
          <p class="stat-label" :class="stats.unassignedCount > 0 ? 'text-amber-900' : 'text-emerald-800'">
            Needs teacher
          </p>
          <span
            v-if="stats.unassignedCount > 0"
            class="h-2 w-2 rounded-full bg-amber-500"
            aria-hidden="true"
          ></span>
        </div>
        <p
          v-if="!pending"
          class="stat-value"
          :class="stats.unassignedCount > 0 ? 'text-amber-800' : 'text-emerald-700'"
        >
          {{ stats.unassignedCount }}
        </p>
        <div v-else class="skeleton mt-2 h-8 w-10"></div>
      </button>
    </section>

    <!-- Toolbar -->
    <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative flex-1 sm:max-w-sm">
        <label for="overview-search" class="sr-only">
          {{ activeTab === 'classes' ? 'Search classes or teachers' : 'Search staff' }}
        </label>
        <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id="overview-search"
          v-model="searchQuery"
          type="search"
          autocomplete="off"
          :placeholder="activeTab === 'classes' ? 'Search classes or teachers…' : 'Search staff by name or email…'"
          class="field h-11 w-full pl-10 pr-3"
        />
      </div>

      <div v-if="activeTab === 'classes'" class="segmented self-start sm:self-auto" role="group" aria-label="Filter classes">
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          :aria-pressed="activeFilter === filter.value"
          :class="['segmented-btn', activeFilter === filter.value && 'is-active']"
          @click="activeFilter = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="pending" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading classes">
      <div v-for="n in 6" :key="n" class="card space-y-4 p-5">
        <div class="flex items-start justify-between">
          <div class="space-y-2">
            <div class="skeleton h-5 w-28"></div>
            <div class="skeleton h-3.5 w-20"></div>
          </div>
          <div class="skeleton h-9 w-9"></div>
        </div>
        <div class="skeleton h-14 w-full"></div>
      </div>
    </div>

    <!-- TAB 1: CLASSES -->
    <section v-else-if="activeTab === 'classes'" aria-label="Class allocations">
      <div v-if="filteredClasses.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="cls in filteredClasses"
          :key="cls.class_name"
          class="card flex flex-col justify-between p-5 transition-shadow hover:shadow-md"
        >
          <!-- Card Top -->
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="min-w-0">
              <NuxtLink
                :to="`/admin/classes/${encodeURIComponent(cls.class_name)}`"
                class="group inline-flex items-center gap-1.5 text-lg font-semibold text-gray-900 hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded"
              >
                <span class="truncate">{{ cls.class_name }}</span>
                <svg class="h-4 w-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brand)]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </NuxtLink>
              <p class="mt-0.5 text-xs font-medium text-gray-500">
                <span class="tabular-nums">{{ Number(cls.student_count || 0) }}</span>
                {{ Number(cls.student_count || 0) === 1 ? 'student' : 'students' }} enrolled
              </p>
            </div>

            <NuxtLink
              :to="`/admin/classes/${encodeURIComponent(cls.class_name)}`"
              class="press inline-flex min-h-[36px] shrink-0 items-center rounded-lg bg-[var(--brand-50)] px-2.5 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-100)]"
            >
              Roster
            </NuxtLink>
          </div>

          <!-- Teacher Assignment Area -->
          <div v-if="cls.teacher_name" class="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-2.5">
            <div class="flex min-w-0 items-center gap-2.5">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-xs font-bold text-white" aria-hidden="true">
                {{ initials(cls.teacher_name) }}
              </div>
              <div class="min-w-0">
                <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Class teacher</p>
                <p class="truncate text-sm font-semibold text-gray-900" :title="cls.teacher_name">
                  {{ cls.teacher_name }}
                </p>
              </div>
            </div>

            <button
              type="button"
              :disabled="loadingState[cls.class_name]"
              class="icon-btn shrink-0 text-red-600 hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
              :aria-label="`Remove ${cls.teacher_name} from ${cls.class_name}`"
              @click="promptRemoveTeacher(cls)"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.trash" />
              </svg>
            </button>
          </div>

          <div v-else class="space-y-2.5">
            <div class="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
              <svg class="h-4 w-4 shrink-0 text-amber-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.warn" />
              </svg>
              <span>No teacher assigned</span>
            </div>

            <div class="relative">
              <label :for="`assign-${cls.class_name}`" class="sr-only">Assign teacher to {{ cls.class_name }}</label>
              <select
                :id="`assign-${cls.class_name}`"
                class="field h-11 w-full pl-3 pr-9 disabled:cursor-wait disabled:bg-gray-100"
                :disabled="loadingState[cls.class_name]"
                @change="(e) => assignTeacher(cls.class_name, e.target.value)"
              >
                <option value="" disabled selected>Assign a teacher…</option>
                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.full_name }}</option>
              </select>
              <div v-if="loadingState[cls.class_name]" class="pointer-events-none absolute inset-y-0 right-8 flex items-center">
                <svg class="h-4 w-4 animate-spin text-[var(--brand)]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.25" />
                  <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Empty state -->
      <div v-else class="card flex flex-col items-center px-6 py-14 text-center">
        <p class="text-base font-semibold text-gray-900">No matching classes</p>
        <p class="mt-1 text-sm text-gray-500">Try another search term or clear your filters.</p>
        <button type="button" class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline" @click="clearFilters">
          Clear filters
        </button>
      </div>
    </section>

    <!-- TAB 2: TEACHERS -->
    <section v-else aria-label="Staff directory" class="card overflow-hidden">
      <div v-if="filteredTeachers.length" class="divide-y divide-gray-100">
        <div
          v-for="teacher in filteredTeachers"
          :key="teacher.id"
          class="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50/80 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div class="flex min-w-0 items-center gap-3.5">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-50)] text-xs font-bold text-[var(--brand)]" aria-hidden="true">
              {{ initials(teacher.full_name) }}
            </div>
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-gray-900">{{ teacher.full_name }}</p>
              <p class="truncate text-xs text-gray-500">{{ teacher.email }}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 sm:justify-end">
            <template v-if="teacherClasses(teacher.full_name).length">
              <NuxtLink
                v-for="clsName in teacherClasses(teacher.full_name)"
                :key="clsName"
                :to="`/admin/classes/${encodeURIComponent(clsName)}`"
                class="press inline-flex min-h-[32px] items-center rounded-full bg-[var(--brand-50)] px-3 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-100)]"
              >
                {{ clsName }}
              </NuxtLink>
            </template>
            <span v-else class="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
              Available
            </span>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center px-6 py-14 text-center">
        <p class="text-base font-semibold text-gray-900">No matching staff</p>
        <p class="mt-1 text-sm text-gray-500">Try a different name or email address.</p>
        <button v-if="searchQuery" type="button" class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline" @click="searchQuery = ''">
          Clear search
        </button>
      </div>
    </section>

    <!-- Remove Teacher Confirmation Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="pendingRemoval" class="modal-root" @mousedown.self="pendingRemoval = null">
          <div class="modal-panel max-w-sm" role="alertdialog" aria-modal="true" aria-labelledby="remove-title" aria-describedby="remove-desc">
            <div class="p-5 sm:p-6">
              <h2 id="remove-title" class="text-lg font-semibold text-gray-900">
                Unassign {{ pendingRemoval.teacher_name }}?
              </h2>
              <p id="remove-desc" class="mt-2 text-sm text-gray-600">
                <strong class="font-semibold">{{ pendingRemoval.class_name }}</strong> will be marked as unassigned until you select another teacher.
              </p>
              <div class="mt-6 flex justify-end gap-2">
                <button type="button" class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100" @click="pendingRemoval = null">
                  Cancel
                </button>
                <button
                  type="button"
                  :disabled="loadingState[pendingRemoval.class_name]"
                  class="press min-h-[44px] rounded-xl bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                  @click="confirmRemoveTeacher"
                >
                  {{ loadingState[pendingRemoval.class_name] ? 'Removing…' : 'Unassign' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })

defineOgImageComponent('TcadMis', {
  title: 'Admin Dashboard',
  subtitle: 'Overseeing institutional excellence and academic integrity.',
  label: 'Administrator'
})

const icons = {
  trash: 'M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z'
}

// Safe Toast Fallback
const toastComposable = useToast ? useToast() : null
const showToast = toastComposable?.showToast || ((msg) => alert(msg))

// --- State ---
const activeTab = ref('classes')
const searchQuery = ref('')
const activeFilter = ref('all')
const loadingState = ref({})
const pendingRemoval = ref(null)

// --- Data ---
const { data, pending, error, refresh } = await useFetch('/api/admin/dashboard-stats')

const classes = computed(() => data.value?.classes || [])
const teachers = computed(() => data.value?.teachers || [])

const stats = computed(() => ({
  totalClasses: classes.value.length,
  totalTeachers: teachers.value.length,
  totalStudents: classes.value.reduce((sum, c) => sum + Number(c.student_count || 0), 0),
  unassignedCount: classes.value.filter((c) => !c.teacher_name).length
}))

const tabs = computed(() => [
  { label: 'Classes', value: 'classes', count: stats.value.totalClasses },
  { label: 'Teachers', value: 'teachers', count: stats.value.totalTeachers }
])

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Unassigned', value: 'unassigned' }
]

const filteredClasses = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return classes.value.filter((c) => {
    if (activeFilter.value === 'assigned' && !c.teacher_name) return false
    if (activeFilter.value === 'unassigned' && c.teacher_name) return false
    if (!q) return true
    return (
      c.class_name.toLowerCase().includes(q) ||
      (c.teacher_name && c.teacher_name.toLowerCase().includes(q))
    )
  })
})

const teacherClasses = (fullName) =>
  classes.value
    .filter((c) => c.teacher_name === fullName)
    .map((c) => c.class_name)

const filteredTeachers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return teachers.value
  return teachers.value.filter((t) => {
    const assigned = teacherClasses(t.full_name).join(' ').toLowerCase()
    return (
      t.full_name.toLowerCase().includes(q) ||
      (t.email && t.email.toLowerCase().includes(q)) ||
      assigned.includes(q)
    )
  })
})

// --- Helpers ---
const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || '?'

const clearFilters = () => {
  searchQuery.value = ''
  activeFilter.value = 'all'
}

const jumpToUnassigned = () => {
  activeTab.value = 'classes'
  activeFilter.value = stats.value.unassignedCount > 0 ? 'unassigned' : 'all'
}

// --- Actions ---
const assignTeacher = async (className, teacherId) => {
  if (!teacherId) return
  loadingState.value[className] = true
  try {
    const res = await $fetch('/api/admin/assign-class', {
      method: 'POST',
      body: { className, teacherId, action: 'assign' }
    })
    await refresh()
    showToast(res.message || 'Teacher assigned', 'success')
  } catch (err) {
    showToast(err.data?.message || 'Assignment failed', 'error')
    await refresh()
  } finally {
    loadingState.value[className] = false
  }
}

const promptRemoveTeacher = (cls) => {
  pendingRemoval.value = cls
}

const confirmRemoveTeacher = async () => {
  if (!pendingRemoval.value) return
  const className = pendingRemoval.value.class_name
  loadingState.value[className] = true
  try {
    await $fetch('/api/admin/assign-class', {
      method: 'POST',
      body: { className, action: 'remove' }
    })
    pendingRemoval.value = null
    await refresh()
    showToast('Teacher unassigned', 'success')
  } catch {
    showToast('Failed to remove teacher', 'error')
  } finally {
    loadingState.value[className] = false
  }
}

// --- Modal Accessibility ---
watch(pendingRemoval, (open) => {
  if (typeof document !== 'undefined') document.body.style.overflow = open ? 'hidden' : ''
})

const onKeydown = (e) => {
  if (e.key === 'Escape' && pendingRemoval.value) pendingRemoval.value = null
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.dashboard-page {
  --brand: #09033b;
  --brand-hover: #170e63;
  --brand-50: #f2f1fa;
  --brand-100: #e4e2f5;
  --ease-out: cubic-bezier(0.32, 0.72, 0, 1);
}

.display {
  line-height: 1.05;
  letter-spacing: -0.02em;
  font-optical-sizing: auto;
}

.card {
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

/* ---------- KPI Tiles ---------- */
.stat-card {
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 1rem 1.125rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}
.stat-label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #6b7280;
}
.stat-value {
  margin-top: 0.25rem;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

/* ---------- Press & Icon Buttons ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

.icon-btn {
  display: inline-flex;
  height: 2.5rem;
  width: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.65rem;
  touch-action: manipulation;
  cursor: pointer;
  transition: background-color 150ms ease-out, color 150ms ease-out, transform 100ms ease-out;
}
.icon-btn:active { transform: scale(0.94); }
.icon-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* ---------- Inputs & Segmented Control ---------- */
.field {
  border-radius: 0.75rem;
  border: 1px solid #d1d5db;
  background: #fff;
  font-size: 0.875rem;
  color: #111827;
  transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
}
.field::placeholder { color: #6b7280; }
.field:focus {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgb(9 3 59 / 0.15);
}

.segmented {
  display: inline-flex;
  gap: 2px;
  border-radius: 0.75rem;
  background: #eceef2;
  padding: 3px;
}
.segmented-btn {
  display: inline-flex;
  min-height: 38px;
  align-items: center;
  border-radius: 0.6rem;
  padding: 0 0.875rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #4b5563;
  touch-action: manipulation;
  cursor: pointer;
  transition: background-color 180ms var(--ease-out), color 150ms ease-out, box-shadow 180ms var(--ease-out);
}
.segmented-btn:hover { color: var(--brand); }
.segmented-btn.is-active {
  background: #fff;
  color: var(--brand);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.12);
}
.segmented-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* ---------- Skeleton ---------- */
.skeleton {
  border-radius: 0.75rem;
  background: linear-gradient(100deg, #eceef2 30%, #f7f8fa 50%, #eceef2 70%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
@keyframes shimmer {
  from { background-position: 120% 0; }
  to { background-position: -80% 0; }
}

/* ---------- Modal ---------- */
.modal-root {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(9 3 59 / 0.5);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}
.modal-panel {
  width: 100%;
  max-width: 28rem;
  overflow: hidden;
  border-radius: 1.25rem 1.25rem 0 0;
  background: #fff;
  box-shadow: 0 24px 64px rgb(0 0 0 / 0.3);
  padding-bottom: env(safe-area-inset-bottom);
}
@media (min-width: 640px) {
  .modal-root { align-items: center; padding: 1rem; }
  .modal-panel { border-radius: 1.25rem; padding-bottom: 0; }
}
.modal-enter-active { transition: opacity 220ms ease-out; }
.modal-enter-active .modal-panel { transition: transform 380ms var(--ease-out), opacity 220ms ease-out; }
.modal-leave-active { transition: opacity 180ms ease-out; }
.modal-leave-active .modal-panel { transition: transform 240ms var(--ease-out), opacity 180ms ease-out; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal-panel, .modal-leave-to .modal-panel { opacity: 0; transform: translateY(28px) scale(0.98); }

/* ---------- Accessibility preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
  .press:active:not(:disabled), .icon-btn:active { transform: none; }
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active .modal-panel, .modal-leave-active .modal-panel { transition: opacity 150ms ease; }
  .modal-enter-from .modal-panel, .modal-leave-to .modal-panel { transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .modal-root { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .card, .stat-card { border-color: #6b7280; }
}
</style>