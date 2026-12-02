<template>
  <div class="teacher-dashboard mx-auto w-full max-w-6xl p-4 pb-16 font-sans sm:p-8">
    <!-- Header -->
    <header class="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">Teacher workspace</p>
        <h1 class="display mt-1 text-3xl font-semibold text-[var(--brand)] sm:text-4xl">
          Welcome, {{ user?.full_name || 'Teacher' }}
        </h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">
          Select a class below to manage students, PACEs, and term results.
        </p>
      </div>

      <!-- Quick Summary -->
      <dl v-if="!error" class="grid grid-cols-2 gap-3 self-start md:self-auto">
        <div class="stat-tile">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Classes</dt>
          <dd v-if="!pending" class="mt-0.5 text-2xl font-semibold tabular-nums text-[var(--brand)]">
            {{ classes.length }}
          </dd>
          <div v-else class="skeleton mt-1.5 h-7 w-10"></div>
        </div>
        <div class="stat-tile">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Students</dt>
          <dd v-if="!pending" class="mt-0.5 text-2xl font-semibold tabular-nums text-gray-900">
            {{ totalStudents }}
          </dd>
          <div v-else class="skeleton mt-1.5 h-7 w-12"></div>
        </div>
      </dl>
    </header>

    <!-- Load Error -->
    <div
      v-if="error"
      role="alert"
      class="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span>We couldn’t load your assigned classes. Check your connection and try again.</span>
      <button
        type="button"
        class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline"
        @click="refresh()"
      >
        Retry
      </button>
    </div>

    <!-- Loading Skeleton -->
    <div
      v-if="pending"
      class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading your classes"
    >
      <div v-for="n in 3" :key="n" class="card space-y-4 p-5">
        <div class="flex items-start justify-between">
          <div class="skeleton h-11 w-11"></div>
          <div class="skeleton h-6 w-20 !rounded-full"></div>
        </div>
        <div class="space-y-2">
          <div class="skeleton h-5 w-32"></div>
          <div class="skeleton h-4 w-44"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <section
      v-else-if="classes.length === 0"
      class="card mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center"
      aria-label="No assigned classes"
    >
      <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="icons.academic" />
        </svg>
      </div>
      <h2 class="text-lg font-semibold text-gray-900">No classes assigned yet</h2>
      <p class="mt-1 text-sm text-gray-500">
        Contact the school administrator to assign you to a class. Once assigned, it will appear here automatically.
      </p>
    </section>

    <!-- Assigned Classes Grid -->
    <section v-else aria-label="My classes">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="cls in classes"
          :key="cls.class_name"
          :to="`/teacher/class/${encodeURIComponent(cls.class_name)}`"
          class="class-card card press group flex flex-col justify-between p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
        >
          <div class="mb-5 flex items-start justify-between gap-3">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-50)] text-[var(--brand)] transition-colors duration-200 group-hover:bg-[var(--brand)] group-hover:text-white">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.book" />
              </svg>
            </div>

            <span class="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold tabular-nums text-gray-700">
              {{ Number(cls.student_count || 0) }}
              {{ Number(cls.student_count || 0) === 1 ? 'student' : 'students' }}
            </span>
          </div>

          <div>
            <h2 class="text-lg font-semibold text-gray-900 transition-colors group-hover:text-[var(--brand)]">
              {{ cls.class_name }}
            </h2>
            <p class="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 group-hover:text-[var(--brand)]">
              <span>Manage roster &amp; results</span>
              <svg
                class="chevron h-4 w-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path :d="icons.chevronRight" />
              </svg>
            </p>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'teacher' })

defineOgImageComponent('TcadMis', {
  title: 'Teacher Portal',
  subtitle: 'Academic Excellence & Godly Education',
  label: 'Teacher'
})

const icons = {
  book: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25',
  academic: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
  chevronRight: 'M9 5l7 7-7 7'
}

const { user } = useUserSession()
const { data, pending, error, refresh } = await useFetch('/api/teacher/my-classes')

const classes = computed(() => data.value?.classes || [])
const totalStudents = computed(() =>
  classes.value.reduce((sum, cls) => sum + Number(cls.student_count || 0), 0)
)
</script>

<style scoped>
/* ---------- Tokens ---------- */
.teacher-dashboard {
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
  min-width: 6.25rem;
  flex-direction: column;
  justify-content: center;
  border-radius: 0.875rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 0.625rem 1rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

/* ---------- Press & Card Hover ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, border-color 150ms ease-out, box-shadow 150ms ease-out, color 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.98); }

.class-card:hover {
  border-color: var(--brand-100);
  box-shadow: 0 8px 24px rgb(9 3 59 / 0.08);
}

.chevron { transition: transform 200ms var(--ease-out), color 150ms ease-out; }
.class-card:hover .chevron {
  transform: translateX(3px);
  color: var(--brand);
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
  .chevron, .class-card:hover .chevron { transform: none; transition: none; }
}
@media (prefers-contrast: more) {
  .card, .stat-tile { border-color: #6b7280; }
}
</style>