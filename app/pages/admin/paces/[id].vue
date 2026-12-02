<template>
  <div class="paces-page min-h-screen bg-gray-50 p-4 pb-16 font-sans md:p-8">
    <div class="mx-auto max-w-6xl">
      <!-- Header -->
      <header class="mb-6 md:mb-8">
        <nav aria-label="Breadcrumb" class="mb-3 flex flex-wrap items-center gap-1 text-sm text-gray-500">
          <NuxtLink
            to="/admin/dashboard"
            class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Dashboard
          </NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <NuxtLink
            :to="`/admin/students/${studentId}`"
            class="press inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Profile
          </NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <span class="px-1 font-semibold text-gray-900" aria-current="page">PACE history</span>
        </nav>

        <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 class="display text-3xl font-semibold text-[var(--brand)] md:text-4xl">Academic PACEs</h1>
            <p v-if="student" class="mt-1 text-sm text-gray-500 sm:text-base">
              Viewing curriculum progress for
              <span class="font-semibold text-gray-900">{{ studentName }}</span>
            </p>
            <div v-else-if="pending" class="skeleton mt-2 h-5 w-56" aria-hidden="true"></div>
          </div>

          <span
            class="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm"
            role="status"
          >
            <svg class="h-3.5 w-3.5 text-gray-500" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Read-only view
          </span>
        </div>
      </header>

      <!-- Loading skeleton -->
      <div v-if="pending" class="space-y-6" aria-busy="true" aria-label="Loading academic PACE records">
        <div class="card flex items-center gap-4 p-4 sm:p-5">
          <div class="skeleton h-12 w-12 shrink-0 !rounded-full"></div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-4 w-44"></div>
            <div class="skeleton h-3.5 w-32"></div>
          </div>
          <div class="skeleton hidden h-11 w-32 sm:block"></div>
        </div>
        <div class="card space-y-4 p-5 sm:p-6">
          <div class="skeleton h-6 w-40"></div>
          <div class="skeleton h-48 w-full"></div>
        </div>
      </div>

      <!-- Error / not found -->
      <div v-else-if="error || !student" class="card mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">
          {{ error ? 'We couldn’t load these PACE records' : 'Student not found' }}
        </h2>
        <p class="mt-1 text-sm text-gray-500">
          {{ error ? 'Check your connection and try again.' : 'This student may have been moved or deleted.' }}
        </p>
        <div class="mt-5 flex gap-2">
          <button
            v-if="error"
            type="button"
            class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
            @click="refresh()"
          >
            Retry
          </button>
          <NuxtLink
            to="/admin/dashboard"
            class="press inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Back to dashboard
          </NuxtLink>
        </div>
      </div>

      <!-- Content -->
      <div v-else class="panel-in space-y-6">
        <!-- Student context strip -->
        <section class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Student summary">
          <div class="flex min-w-0 items-center gap-3.5">
            <img
              v-if="student.photo_url"
              :src="student.photo_url"
              :alt="`Photo of ${studentName}`"
              class="h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover"
            />
            <div
              v-else
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand-50)] text-sm font-bold uppercase text-[var(--brand)]"
              aria-hidden="true"
            >
              {{ initials }}
            </div>

            <div class="min-w-0">
              <p class="truncate text-base font-semibold text-gray-900">{{ studentName }}</p>
              <div class="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span v-if="student.admission_number" class="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-gray-600">
                  {{ student.admission_number }}
                </span>
                <span v-if="student.class_level" class="rounded-full bg-[var(--brand-50)] px-2.5 py-0.5 font-semibold text-[var(--brand)]">
                  {{ student.class_level }}
                </span>
              </div>
            </div>
          </div>

          <NuxtLink
            :to="`/admin/students/${studentId}`"
            class="press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 19l-7-7 7-7" />
            </svg>
            Back to profile
          </NuxtLink>
        </section>

        <!-- Pace Tracker -->
        <section aria-label="PACE tracker">
          <PaceTracker
            :student-id="studentId"
            mode="admin"
          />
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })

const route = useRoute()
const studentId = route.params.id

const { data: student, pending, error, refresh } = await useFetch('/api/admin/student-details', {
  params: { id: studentId },
  transform: (res) => res?.student || null
})

const studentName = computed(() => {
  if (!student.value) return ''
  if (student.value.full_name) return student.value.full_name
  return [student.value.first_name, student.value.last_name].filter(Boolean).join(' ')
})

const initials = computed(() => {
  const s = student.value
  if (!s) return '?'
  if (s.first_name || s.last_name) {
    return `${(s.first_name || '?')[0]}${(s.last_name || '')[0] || ''}`.toUpperCase()
  }
  return studentName.value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || '?'
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.paces-page {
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

/* ---------- Press feedback ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) {
  transform: scale(0.97);
}

/* ---------- Skeleton shimmer ---------- */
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

/* ---------- Entrance ---------- */
.panel-in {
  animation: panel-in 320ms var(--ease-out) both;
}
@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

/* ---------- Accessibility preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton,
  .panel-in {
    animation: none;
  }
  .press:active:not(:disabled) {
    transform: none;
  }
}

@media (prefers-contrast: more) {
  .card {
    border-color: #6b7280;
  }
}
</style>