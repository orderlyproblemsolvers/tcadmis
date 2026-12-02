<template>
  <div class="roster-page mx-auto w-full max-w-6xl p-4 pb-16 font-sans sm:p-8">

    <!-- Header -->
    <header class="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <nav aria-label="Breadcrumb" class="mb-2 flex items-center gap-1 text-sm text-gray-500">
          <NuxtLink
            to="/teacher/dashboard"
            class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Overview
          </NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <span class="px-1 font-semibold text-gray-900" aria-current="page">{{ className }}</span>
        </nav>

        <h1 class="display text-3xl font-semibold text-[var(--brand)] sm:text-4xl">{{ className }}</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">
          Manage student profiles, term scores, and report cards.
        </p>
      </div>

      <!-- Enrolled Count Tile -->
      <div class="stat-tile self-start md:self-auto">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Enrolled</span>
        <span v-if="!pending" class="mt-0.5 text-2xl font-semibold tabular-nums text-[var(--brand)]">
          {{ students.length }}
        </span>
        <div v-else class="skeleton mt-1.5 h-7 w-10"></div>
      </div>
    </header>

    <!-- Load Error -->
    <div
      v-if="error"
      role="alert"
      class="card mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center"
    >
      <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
        <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="icons.warn" />
        </svg>
      </div>
      <h2 class="text-lg font-semibold text-gray-900">We couldn’t load this class</h2>
      <p class="mt-1 text-sm text-gray-500">{{ error.message || 'Check your connection and try again.' }}</p>
      <div class="mt-5 flex gap-2">
        <button
          type="button"
          class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
          @click="refresh()"
        >
          Retry
        </button>
        <NuxtLink
          to="/teacher/dashboard"
          class="press inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-50)]"
        >
          Back to overview
        </NuxtLink>
      </div>
    </div>

    <template v-else>
      <!-- Search Toolbar -->
      <div v-if="!pending && students.length > 0" class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div class="relative flex-1 sm:max-w-sm">
          <label for="roster-search" class="sr-only">Search students</label>
          <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="roster-search"
            v-model="search"
            type="search"
            autocomplete="off"
            placeholder="Search by name or admission number…"
            class="field h-11 w-full pl-10 pr-3"
          />
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="pending" class="card divide-y divide-gray-100 overflow-hidden" aria-busy="true" aria-label="Loading class roster">
        <div v-for="n in 6" :key="n" class="flex items-center justify-between gap-4 px-5 py-4">
          <div class="flex items-center gap-3.5">
            <div class="skeleton h-10 w-10 shrink-0 !rounded-full"></div>
            <div class="space-y-2">
              <div class="skeleton h-4 w-36"></div>
              <div class="skeleton h-3 w-24"></div>
            </div>
          </div>
          <div class="flex gap-2">
            <div class="skeleton h-10 w-24"></div>
            <div class="skeleton hidden h-10 w-24 sm:block"></div>
          </div>
        </div>
      </div>

      <!-- Roster List -->
      <section v-else class="card overflow-hidden" aria-label="Student roster">
        <div class="flex items-center justify-between border-b border-gray-200 bg-gray-50/80 px-4 py-2.5 sm:px-5">
          <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">
            <span v-if="visibleStudents.length === students.length">Students</span>
            <span v-else class="tabular-nums">Showing {{ visibleStudents.length }} of {{ students.length }}</span>
          </p>
          <p class="hidden text-xs font-semibold uppercase tracking-wider text-gray-500 sm:block">Actions</p>
        </div>

        <ul v-if="visibleStudents.length" class="divide-y divide-gray-100">
          <li
            v-for="student in visibleStudents"
            :key="student.id"
            class="roster-row flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <!-- Student Identity -->
            <div class="flex min-w-0 items-center gap-3.5">
              <div class="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--brand-50)] ring-2 ring-white shadow-xs">
                <img
                  v-if="student.photo_url"
                  :src="student.photo_url"
                  :alt="`${student.first_name} ${student.last_name}`"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center text-xs font-bold uppercase text-[var(--brand)]"
                  aria-hidden="true"
                >
                  {{ initials(student) }}
                </div>
              </div>

              <div class="min-w-0">
                <NuxtLink
                  :to="`/teacher/students/${student.id}`"
                  class="block truncate text-[15px] font-semibold text-gray-900 transition-colors hover:text-[var(--brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded"
                >
                  {{ student.last_name }}, {{ student.first_name }}
                </NuxtLink>
                <p class="mt-0.5 font-mono text-xs text-gray-500">
                  {{ student.admission_number }}
                </p>
              </div>
            </div>

            <!-- Row Actions -->
            <div class="flex items-center gap-2 sm:shrink-0">
              <NuxtLink
                :to="`/teacher/results/${student.id}`"
                class="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-1 sm:flex-none"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.pencil" />
                </svg>
                <span>Input scores</span>
              </NuxtLink>

              <NuxtLink
                :to="`/report/${student.id}`"
                class="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 shadow-xs transition-colors hover:bg-gray-50 hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] sm:flex-none"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.document" />
                </svg>
                <span>View report</span>
              </NuxtLink>
            </div>
          </li>
        </ul>

        <!-- Empty: no students in class -->
        <div v-else-if="students.length === 0" class="flex flex-col items-center px-6 py-16 text-center">
          <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-50)] text-[var(--brand)]">
            <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.users" />
            </svg>
          </div>
          <h2 class="text-lg font-semibold text-gray-900">No students in {{ className }} yet</h2>
          <p class="mt-1 max-w-xs text-sm text-gray-500">
            There are no students currently registered in this class.
          </p>
        </div>

        <!-- Empty: search hides everything -->
        <div v-else class="flex flex-col items-center px-6 py-14 text-center">
          <h2 class="text-base font-semibold text-gray-900">No matching students</h2>
          <p class="mt-1 text-sm text-gray-500">Try a different name or admission number.</p>
          <button
            type="button"
            class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline"
            @click="search = ''"
          >
            Clear search
          </button>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'teacher' })

const route = useRoute()
const className = decodeURIComponent(String(route.params.id || ''))

const icons = {
  pencil: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z',
  document: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  users: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z'
}

const search = ref('')

const { data, pending, error, refresh } = await useFetch('/api/teacher/class-roster', {
  params: { class_name: className }
})

const students = computed(() => data.value?.students || [])

const visibleStudents = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return students.value
  return students.value.filter((s) =>
    `${s.first_name} ${s.last_name} ${s.admission_number}`.toLowerCase().includes(q)
  )
})

const initials = (s) =>
  `${(s.first_name || '?')[0]}${(s.last_name || '')[0] || ''}`.toUpperCase()
</script>

<style scoped>
/* ---------- Tokens ---------- */
.roster-page {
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

.stat-tile {
  display: flex;
  min-width: 6.5rem;
  flex-direction: column;
  justify-content: center;
  border-radius: 0.875rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 0.625rem 1.125rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

/* ---------- Press & Rows ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

.roster-row { transition: background-color 150ms ease-out; }
.roster-row:hover { background: var(--brand-50); }

/* ---------- Input ---------- */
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

/* ---------- Accessibility Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
  .press:active:not(:disabled) { transform: none; }
}
@media (prefers-contrast: more) {
  .card, .stat-tile { border-color: #6b7280; }
}
</style>