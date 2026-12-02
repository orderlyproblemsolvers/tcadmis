<template>
  <div class="access-page mx-auto w-full max-w-6xl p-4 pb-16 font-sans sm:p-8">
    <!-- Toast -->
    <Teleport to="body">
      <Transition name="toast">
        <div
          v-if="toastMessage"
          :role="toastType === 'error' ? 'alert' : 'status'"
          :class="['toast', toastType === 'success' ? 'bg-green-700' : 'bg-red-700']"
        >
          <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="toastType === 'success' ? icons.check : icons.warn" />
          </svg>
          <span>{{ toastMessage }}</span>
        </div>
      </Transition>
    </Teleport>

    <!-- Header -->
    <header class="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">Administration</p>
        <h1 class="display mt-1 text-3xl font-semibold text-[var(--brand)] sm:text-4xl">Access directory</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">
          Manage Parent Portal admission numbers and access PINs.
        </p>
      </div>

      <div class="stat-tile self-start md:self-auto">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Total PINs</span>
        <span v-if="!pending" class="mt-0.5 text-2xl font-semibold tabular-nums text-[var(--brand)]">
          {{ studentList.length }}
        </span>
        <div v-else class="skeleton mt-1.5 h-7 w-10"></div>
      </div>
    </header>

    <!-- Load Error -->
    <div
      v-if="error"
      role="alert"
      class="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span>We couldn’t load access codes. Check your connection and try again.</span>
      <button type="button" class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline" @click="refresh()">
        Retry
      </button>
    </div>

    <!-- Toolbar -->
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="relative flex-1 sm:max-w-sm">
        <label for="access-search" class="sr-only">Search students</label>
        <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id="access-search"
          v-model="searchQuery"
          type="search"
          autocomplete="off"
          placeholder="Search by name or admission number…"
          class="field h-11 w-full pl-10 pr-3"
        />
      </div>

      <div v-if="classOptions.length > 1" class="sm:w-48">
        <label for="access-class" class="sr-only">Filter by class</label>
        <select id="access-class" v-model="selectedClass" class="field h-11 w-full px-3 font-medium">
          <option value="All">All classes</option>
          <option v-for="cls in classOptions" :key="cls" :value="cls">{{ cls }}</option>
        </select>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="pending" class="card divide-y divide-gray-100 overflow-hidden" aria-busy="true" aria-label="Loading access directory">
      <div v-for="n in 6" :key="n" class="flex items-center justify-between gap-4 px-5 py-4">
        <div class="space-y-2">
          <div class="skeleton h-4 w-40"></div>
          <div class="skeleton h-3 w-28"></div>
        </div>
        <div class="flex items-center gap-3">
          <div class="skeleton h-6 w-20"></div>
          <div class="skeleton h-10 w-24"></div>
        </div>
      </div>
    </div>

    <!-- Directory List -->
    <section v-else class="card overflow-hidden" aria-label="Student access codes">
      <div class="flex items-center justify-between border-b border-gray-200 bg-gray-50/80 px-4 py-2 sm:px-5">
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span v-if="filteredStudents.length === studentList.length">Students</span>
          <span v-else class="tabular-nums">Showing {{ filteredStudents.length }} of {{ studentList.length }}</span>
        </p>

        <button
          v-if="filteredStudents.length > 0"
          type="button"
          class="press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          @click="toggleAllPins"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="allVisible ? icons.eyeOff : icons.eye" />
          </svg>
          {{ allVisible ? 'Hide all PINs' : 'Show all PINs' }}
        </button>
      </div>

      <ul v-if="filteredStudents.length" class="divide-y divide-gray-100">
        <li
          v-for="student in filteredStudents"
          :key="student.id"
          class="access-row flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <!-- Student Identity -->
          <div class="flex min-w-0 items-center gap-3.5">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-50)] text-xs font-bold uppercase text-[var(--brand)]" aria-hidden="true">
              {{ initials(student) }}
            </div>
            <div class="min-w-0">
              <NuxtLink
                :to="`/admin/students/${student.id}`"
                class="block truncate text-[15px] font-semibold text-gray-900 hover:text-[var(--brand)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded"
              >
                {{ student.first_name }} {{ student.last_name }}
              </NuxtLink>
              <div class="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                <span class="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-gray-600">
                  {{ student.admission_number }}
                </span>
                <span v-if="student.class_level" class="font-medium text-gray-500">
                  {{ student.class_level }}
                </span>
              </div>
            </div>
          </div>

          <!-- PIN & Copy Controls -->
          <div class="flex items-center justify-between gap-3 border-t border-gray-100 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
            <div class="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50/80 pl-3 pr-1 py-0.5">
              <span
                class="min-w-[4.75rem] font-mono text-sm font-bold tracking-[0.2em] tabular-nums"
                :class="isPinVisible(student.id) ? 'text-[var(--brand)]' : 'text-gray-400'"
                :aria-label="isPinVisible(student.id) ? `PIN ${student.access_code}` : 'PIN hidden'"
              >
                {{ isPinVisible(student.id) ? (student.access_code || '----') : '••••••' }}
              </span>

              <button
                type="button"
                class="icon-btn"
                :aria-label="isPinVisible(student.id) ? `Hide PIN for ${student.first_name}` : `Show PIN for ${student.first_name}`"
                :aria-pressed="isPinVisible(student.id)"
                @click="togglePin(student.id)"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="isPinVisible(student.id) ? icons.eyeOff : icons.eye" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              class="press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
              :class="copiedId === student.id
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-gray-200 bg-white text-gray-700 shadow-xs hover:bg-gray-50 hover:text-[var(--brand)]'"
              @click="copyToClipboard(student)"
            >
              <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="copiedId === student.id ? icons.check : icons.copy" />
              </svg>
              <span>{{ copiedId === student.id ? 'Copied' : 'Copy info' }}</span>
            </button>
          </div>
        </li>
      </ul>

      <!-- Empty: no students at all -->
      <div v-else-if="studentList.length === 0" class="flex flex-col items-center px-6 py-16 text-center">
        <p class="text-base font-semibold text-gray-900">No access codes yet</p>
        <p class="mt-1 max-w-xs text-sm text-gray-500">
          Register students to generate Parent Portal admission numbers and PINs.
        </p>
      </div>

      <!-- Empty: filters hide everything -->
      <div v-else class="flex flex-col items-center px-6 py-14 text-center">
        <p class="text-base font-semibold text-gray-900">No matching students</p>
        <p class="mt-1 text-sm text-gray-500">Try a different search term or class filter.</p>
        <button
          type="button"
          class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline"
          @click="clearFilters"
        >
          Clear filters
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })

const icons = {
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  eye: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  eyeOff: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18',
  copy: 'M11 9h7a2 2 0 012 2v7a2 2 0 01-2 2h-7a2 2 0 01-2-2v-7a2 2 0 012-2zM5 15V6a2 2 0 012-2h9'
}

// --- State ---
const searchQuery = ref('')
const selectedClass = ref('All')
const visiblePins = ref([])
const copiedId = ref(null)

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimer
let copyTimer

const showToast = (msg, type = 'success') => {
  clearTimeout(toastTimer)
  toastMessage.value = msg
  toastType.value = type
  toastTimer = setTimeout(() => { toastMessage.value = '' }, 3200)
}

// --- Data ---
const { data: students, pending, error, refresh } = await useFetch('/api/admin/all-access-codes')
const studentList = computed(() => Array.isArray(students.value) ? students.value : [])

const classOptions = computed(() => {
  const unique = [...new Set(studentList.value.map((s) => s.class_level).filter(Boolean))]
  return unique
})

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return studentList.value.filter((s) => {
    if (selectedClass.value !== 'All' && s.class_level !== selectedClass.value) return false
    if (!q) return true
    return `${s.first_name} ${s.last_name} ${s.admission_number}`.toLowerCase().includes(q)
  })
})

// --- PIN Visibility ---
const isPinVisible = (id) => visiblePins.value.includes(id)

const togglePin = (id) => {
  if (isPinVisible(id)) {
    visiblePins.value = visiblePins.value.filter((x) => x !== id)
  } else {
    visiblePins.value = [...visiblePins.value, id]
  }
}

const allVisible = computed(() =>
  filteredStudents.value.length > 0 &&
  filteredStudents.value.every((s) => isPinVisible(s.id))
)

const toggleAllPins = () => {
  const visibleIds = filteredStudents.value.map((s) => s.id)
  if (allVisible.value) {
    const drop = new Set(visibleIds)
    visiblePins.value = visiblePins.value.filter((id) => !drop.has(id))
  } else {
    visiblePins.value = [...new Set([...visiblePins.value, ...visibleIds])]
  }
}

// --- Helpers & Actions ---
const initials = (s) =>
  `${(s.first_name || '?')[0]}${(s.last_name || '')[0] || ''}`.toUpperCase()

const clearFilters = () => {
  searchQuery.value = ''
  selectedClass.value = 'All'
}

const copyToClipboard = async (student) => {
  const text = `TCA Parent Portal Access\nStudent: ${student.first_name} ${student.last_name}\nAdm No: ${student.admission_number}\nPIN: ${student.access_code}`
  try {
    await navigator.clipboard.writeText(text)
    copiedId.value = student.id
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copiedId.value = null }, 2000)
    showToast(`Access info for ${student.first_name} copied`, 'success')
  } catch {
    showToast('Failed to copy. Please copy manually.', 'error')
  }
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearTimeout(copyTimer)
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.access-page {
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

/* ---------- Press & Icon Buttons ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, border-color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

.icon-btn {
  display: inline-flex;
  height: 2.5rem;
  width: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.65rem;
  color: #4b5563;
  touch-action: manipulation;
  cursor: pointer;
  transition: background-color 150ms ease-out, color 150ms ease-out, transform 100ms ease-out;
}
.icon-btn:hover { background: #e5e7eb; color: var(--brand); }
.icon-btn:active { transform: scale(0.94); }
.icon-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* ---------- Rows & Inputs ---------- */
.access-row { transition: background-color 150ms ease-out; }
.access-row:hover { background: var(--brand-50); }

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

/* ---------- Skeleton & Toast ---------- */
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

.toast {
  position: fixed;
  top: max(1.25rem, env(safe-area-inset-top));
  left: 50%;
  z-index: 100;
  display: flex;
  max-width: calc(100vw - 2rem);
  translate: -50% 0;
  align-items: center;
  gap: 0.625rem;
  border-radius: 0.9rem;
  padding: 0.75rem 1.25rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.25);
}
.toast-enter-active { transition: transform 320ms var(--ease-out), opacity 200ms ease-out; }
.toast-leave-active { transition: transform 200ms var(--ease-out), opacity 150ms ease-in; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-16px); }

/* ---------- Accessibility Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
  .press:active:not(:disabled), .icon-btn:active { transform: none; }
  .toast-enter-active, .toast-leave-active { transition: opacity 150ms ease; }
  .toast-enter-from, .toast-leave-to { transform: none; }
}
@media (prefers-contrast: more) {
  .card, .stat-tile { border-color: #6b7280; }
}
</style>