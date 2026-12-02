<template>
  <div class="student-page min-h-screen bg-gray-50 p-4 pb-16 font-sans md:p-8">
    <div class="mx-auto max-w-6xl">
      <!-- Header -->
      <header class="mb-6 md:mb-8">
        <nav aria-label="Breadcrumb" class="mb-3 flex flex-wrap items-center gap-1 text-sm text-gray-500">
          <NuxtLink
            to="/teacher/dashboard"
            class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Overview
          </NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <NuxtLink
            v-if="student?.class_level"
            :to="`/teacher/class/${encodeURIComponent(student.class_level)}`"
            class="press inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            {{ student.class_level }}
          </NuxtLink>
          <span v-else class="px-2 text-gray-400">…</span>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <span class="px-1 font-semibold text-gray-900" aria-current="page">Student profile</span>
        </nav>

        <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h1 class="display text-3xl font-semibold text-[var(--brand)] md:text-4xl">Student details</h1>

          <div v-if="student" class="flex w-full gap-2 sm:w-auto">
            <NuxtLink
              :to="`/teacher/results/${student.id}`"
              class="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 sm:flex-none"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.pencil" />
              </svg>
              Input scores
            </NuxtLink>
          </div>
        </div>
      </header>

      <!-- Loading Skeleton -->
      <div v-if="pending" class="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8" aria-busy="true" aria-label="Loading student profile">
        <div class="card overflow-hidden lg:col-span-1">
          <div class="skeleton h-24 !rounded-none"></div>
          <div class="space-y-3 p-6">
            <div class="skeleton mx-auto -mt-14 h-24 w-24 !rounded-full ring-4 ring-white"></div>
            <div class="skeleton mx-auto h-5 w-2/3"></div>
            <div class="skeleton mx-auto h-4 w-1/3"></div>
            <div class="skeleton mt-6 h-32 w-full"></div>
          </div>
        </div>
        <div class="space-y-6 lg:col-span-2">
          <div class="skeleton h-24 w-full"></div>
          <div class="skeleton h-64 w-full"></div>
        </div>
      </div>

      <!-- Error / Not Found -->
      <div v-else-if="error || !student" class="card mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.warn" />
          </svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">
          {{ error ? 'Unable to load student profile' : 'Student not found' }}
        </h2>
        <p class="mt-1 text-sm text-gray-500">
          {{ error?.message || 'This student may have been moved or you may not have access to this class.' }}
        </p>
        <div class="mt-5 flex gap-2">
          <button
            v-if="error"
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

      <!-- Content -->
      <div v-else class="panel-in grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <!-- LEFT: Profile & Guardian -->
        <div class="space-y-6 lg:col-span-1">
          <section class="card overflow-hidden" aria-label="Student summary">
            <div class="relative h-24 bg-[var(--brand)]">
              <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,_white_1px,_transparent_1px)] bg-[length:10px_10px] opacity-10"></div>
            </div>

            <div class="px-5 pb-6 sm:px-6">
              <!-- Avatar -->
              <div class="relative -mt-12 mb-3 flex justify-center">
                <img
                  v-if="student.photo_url"
                  :src="student.photo_url"
                  :alt="`Photo of ${student.first_name} ${student.last_name}`"
                  class="h-24 w-24 rounded-full bg-white object-cover shadow-lg ring-4 ring-white"
                />
                <div
                  v-else
                  class="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand-50)] text-3xl font-bold uppercase text-[var(--brand)] shadow-lg ring-4 ring-white"
                  aria-hidden="true"
                >
                  {{ initials }}
                </div>
              </div>

              <!-- Name & Badges -->
              <div class="text-center">
                <h2 class="text-xl font-semibold text-gray-900">
                  {{ student.last_name }}, {{ student.first_name }}
                </h2>
                <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
                  <span class="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-xs text-gray-600">
                    {{ student.admission_number }}
                  </span>
                  <span
                    v-if="student.special_needs"
                    class="rounded-full bg-purple-700 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white"
                  >
                    Special needs
                  </span>
                </div>
              </div>

              <!-- Details List -->
              <dl class="mt-6 divide-y divide-gray-200 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm">
                <div class="flex items-center justify-between py-3">
                  <dt class="label !mb-0">Class</dt>
                  <dd class="font-semibold text-[var(--brand)]">{{ student.class_level }}</dd>
                </div>
                <div class="flex items-center justify-between py-3">
                  <dt class="label !mb-0">Date of birth</dt>
                  <dd class="text-right font-medium text-gray-900">
                    <template v-if="student.dob">
                      {{ formatDate(student.dob) }}
                      <span v-if="age !== null" class="block text-xs font-normal text-gray-500">
                        {{ age }} years old
                      </span>
                    </template>
                    <template v-else>Not recorded</template>
                  </dd>
                </div>
                <div class="flex items-center justify-between py-3">
                  <dt class="label !mb-0">Gender</dt>
                  <dd class="font-medium capitalize text-gray-900">{{ student.gender }}</dd>
                </div>
                <div class="flex items-center justify-between py-3">
                  <dt class="label !mb-0">Status</dt>
                  <dd>
                    <span class="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Active
                    </span>
                  </dd>
                </div>
              </dl>

              <!-- Guardian Info -->
              <div class="mt-6">
                <h3 class="label">Guardian</h3>
                <div
                  v-if="student.parent1_name"
                  class="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-xs"
                >
                  <div class="min-w-0">
                    <p class="truncate text-sm font-semibold text-[var(--brand)]">{{ student.parent1_name }}</p>
                    <p class="truncate text-xs text-gray-500">
                      {{ [student.parent1_rel, student.parent1_phone].filter(Boolean).join(' · ') }}
                    </p>
                  </div>
                  <a
                    v-if="student.parent1_phone"
                    :href="`tel:${student.parent1_phone}`"
                    class="icon-btn shrink-0 bg-[var(--brand-50)] text-[var(--brand)]"
                    :aria-label="`Call ${student.parent1_name}`"
                  >
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                      <path :d="icons.phone" />
                    </svg>
                  </a>
                </div>
                <p v-else class="rounded-xl border border-dashed border-gray-300 p-3 text-sm text-gray-500">
                  No guardian information on file.
                </p>
              </div>

              <!-- Medical Alert -->
              <div
                v-if="student.allergies"
                class="mt-4 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-red-900"
                role="note"
              >
                <svg class="mt-0.5 h-5 w-5 shrink-0 text-red-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.warn" />
                </svg>
                <div>
                  <p class="text-[11px] font-bold uppercase tracking-wider text-red-800">Medical alert</p>
                  <p class="mt-0.5 text-sm font-medium">{{ student.allergies }}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- RIGHT: PACEs & Academic History -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Curriculum Progress Card -->
          <section class="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:flex-row sm:items-center">
            <div class="flex items-center gap-4">
              <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-700 shadow-xs">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.chart" />
                </svg>
              </div>
              <div>
                <h2 class="font-semibold text-[var(--brand)]">Curriculum progress</h2>
                <p class="text-sm text-gray-600">Manage ACE PACEs (RR01 – 1072) and update scores.</p>
              </div>
            </div>

            <NuxtLink
              :to="`/teacher/paces/${student.id}`"
              class="press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.pencil" />
              </svg>
              Manage PACEs
            </NuxtLink>
          </section>

          <!-- Academic History -->
          <section class="card p-5 sm:p-6" aria-labelledby="history-title">
            <div class="mb-4 flex items-baseline justify-between gap-2">
              <div>
                <h2 id="history-title" class="text-lg font-semibold text-gray-900">Academic history</h2>
                <p class="text-xs text-gray-500">Published term report cards</p>
              </div>
              <p v-if="history.length" class="text-xs font-medium tabular-nums text-gray-500">
                {{ history.length }} {{ history.length === 1 ? 'report' : 'reports' }}
              </p>
            </div>

            <ul v-if="history.length" class="space-y-3">
              <li v-for="(rec, idx) in history" :key="`${rec.session}-${rec.term}-${idx}`">
                <NuxtLink
                  :to="`/report/${student.id}?session=${encodeURIComponent(rec.session)}&term=${encodeURIComponent(rec.term)}`"
                  target="_blank"
                  rel="noopener"
                  class="history-row group"
                >
                  <div class="flex min-w-0 items-center gap-3.5">
                    <div class="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--brand-100)] bg-[var(--brand-50)] text-[var(--brand)]">
                      <span class="text-xs font-bold leading-none tabular-nums">{{ rec.session?.split('/')[0] || rec.session }}</span>
                      <span v-if="rec.session?.includes('/')" class="mt-0.5 text-[10px] font-semibold leading-none tabular-nums opacity-70">
                        /{{ rec.session.split('/')[1] }}
                      </span>
                    </div>

                    <div class="min-w-0">
                      <p class="truncate font-semibold text-gray-900 group-hover:text-[var(--brand)]">
                        {{ rec.term }} Report
                      </p>
                      <p class="text-xs text-gray-500">{{ rec.class_level }}</p>
                    </div>
                  </div>

                  <span class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700">
                    View report
                    <svg class="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                      <path :d="icons.external" />
                    </svg>
                    <span class="sr-only">(opens in a new tab)</span>
                  </span>
                </NuxtLink>
              </li>
            </ul>

            <div v-else class="flex flex-col items-center rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center">
              <p class="font-semibold text-gray-900">No report cards yet</p>
              <p class="mt-1 max-w-xs text-sm text-gray-500">
                Reports appear here once term results have been recorded for this student.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'teacher' })

const route = useRoute()
const studentId = route.params.id

const icons = {
  pencil: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  phone: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
  external: 'M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25'
}

const { data, pending, error, refresh } = await useFetch('/api/teacher/student-details', {
  params: { id: studentId }
})

const student = computed(() => data.value?.student)
const history = computed(() => data.value?.history || [])

const initials = computed(() => {
  const s = student.value
  if (!s) return '?'
  return `${(s.first_name || '?')[0]}${(s.last_name || '')[0] || ''}`.toUpperCase()
})

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

const age = computed(() => {
  if (!student.value?.dob) return null
  const dob = new Date(student.value.dob)
  if (Number.isNaN(dob.getTime())) return null
  const now = new Date()
  let years = now.getFullYear() - dob.getFullYear()
  if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) {
    years--
  }
  return years
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.student-page {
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

.label {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #4b5563;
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
  height: 2.75rem;
  width: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.65rem;
  touch-action: manipulation;
  cursor: pointer;
  transition: background-color 150ms ease-out, color 150ms ease-out, transform 100ms ease-out;
}
.icon-btn:hover { background: var(--brand-100); }
.icon-btn:active { transform: scale(0.94); }
.icon-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* ---------- History Row ---------- */
.history-row {
  display: flex;
  min-height: 4rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-radius: 0.85rem;
  border: 1px solid #e5e7eb;
  padding: 0.75rem 1rem;
  transition: background-color 150ms ease-out, border-color 150ms ease-out, transform 100ms ease-out;
}
.history-row:hover {
  background: var(--brand-50);
  border-color: var(--brand-100);
}
.history-row:active { transform: scale(0.99); }
.history-row:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

/* ---------- Skeleton & Entrance ---------- */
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

.panel-in { animation: panel-in 320ms var(--ease-out) both; }
@keyframes panel-in {
  from { opacity: 0; transform: translateY(8px); }
}

/* ---------- Accessibility Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton, .panel-in { animation: none; }
  .press:active:not(:disabled), .icon-btn:active, .history-row:active { transform: none; }
}
@media (prefers-contrast: more) {
  .card, .history-row { border-color: #6b7280; }
}
</style>