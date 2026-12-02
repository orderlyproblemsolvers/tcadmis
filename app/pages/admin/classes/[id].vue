<template>
  <div class="class-page mx-auto w-full max-w-5xl p-4 pb-36 sm:p-8 sm:pb-36">
    <UiToast />

    <!-- Header -->
    <header class="mb-6 flex flex-col gap-5 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <NuxtLink
          to="/admin/dashboard"
          class="press -ml-2 mb-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-gray-500 transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Dashboard
        </NuxtLink>
        <h1 class="display text-3xl font-semibold text-[var(--brand)] sm:text-4xl">{{ className }}</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">
          <span class="tabular-nums">{{ students.length }}</span>
          {{ students.length === 1 ? 'student' : 'students' }} enrolled
        </p>
      </div>

      <div class="flex items-stretch gap-3">
        <dl class="grid flex-1 grid-cols-2 gap-3 md:flex-none">
          <div class="stat-tile">
            <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Boys</dt>
            <dd class="text-2xl font-semibold tabular-nums text-blue-700">{{ boysCount }}</dd>
          </div>
          <div class="stat-tile">
            <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Girls</dt>
            <dd class="text-2xl font-semibold tabular-nums text-pink-700">{{ girlsCount }}</dd>
          </div>
        </dl>

        <button
          ref="addBtn"
          type="button"
          class="press inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
          @click="openAddModal"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14" /></svg>
          Add student
        </button>
      </div>
    </header>

    <!-- Load error -->
    <div v-if="error" role="alert" class="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <span>We couldn’t load this class. Check your connection and try again.</span>
      <button type="button" class="press min-h-[44px] rounded-lg px-3 font-semibold underline" @click="refresh()">Retry</button>
    </div>

    <!-- Toolbar -->
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="relative flex-1">
        <label for="student-search" class="sr-only">Search students</label>
        <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path stroke-linecap="round" d="M20 20l-3.5-3.5" /></svg>
        <input
          id="student-search"
          v-model="search"
          type="search"
          autocomplete="off"
          placeholder="Search by name or admission number"
          class="field h-11 w-full pl-10 pr-3"
        />
      </div>

      <div class="segmented" role="group" aria-label="Filter by gender">
        <button
          v-for="opt in genderOptions"
          :key="opt.value"
          type="button"
          :aria-pressed="genderFilter === opt.value"
          :class="['segmented-btn', genderFilter === opt.value && 'is-active']"
          @click="genderFilter = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Roster -->
    <section class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm" aria-label="Student roster">
      <div class="flex items-center gap-3 border-b border-gray-200 bg-gray-50/80 px-2 py-1 sm:px-3">
        <label class="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center" :title="isAllSelected ? 'Deselect all' : 'Select all'">
          <span class="sr-only">Select all visible students</span>
          <input
            type="checkbox"
            class="check"
            :checked="isAllSelected"
            :indeterminate="someSelected"
            :disabled="visibleStudents.length === 0"
            @change="toggleSelectAll"
          />
        </label>
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span v-if="visibleStudents.length === students.length">Students</span>
          <span v-else class="tabular-nums">Showing {{ visibleStudents.length }} of {{ students.length }}</span>
        </p>
        <p class="ml-auto hidden pr-4 text-xs font-semibold uppercase tracking-wider text-gray-500 sm:block sm:w-[11.5rem]">Admission no.</p>
        <span class="hidden w-20 sm:block" aria-hidden="true"></span>
      </div>

      <ul v-if="visibleStudents.length" class="divide-y divide-gray-100">
        <li
          v-for="(student, i) in visibleStudents"
          :key="student.id"
          :class="['student-row group relative flex items-center gap-3 px-2 py-1.5 sm:px-3', animateRows && 'row-in', isSelected(student.id) && 'is-selected']"
          :style="{ '--i': i }"
        >
          <label class="relative z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
            <span class="sr-only">Select {{ student.first_name }} {{ student.last_name }}</span>
            <input v-model="selectedIds" type="checkbox" class="check" :value="student.id" />
          </label>

          <div class="avatar" aria-hidden="true">{{ initials(student) }}</div>

          <div class="min-w-0 flex-1 py-1.5">
            <NuxtLink
              :to="`/admin/students/${student.id}`"
              class="block truncate text-[15px] font-semibold text-gray-900 after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[var(--brand)]"
            >
              {{ student.last_name }}, {{ student.first_name }}
            </NuxtLink>
            <p class="mt-0.5 font-mono text-xs text-gray-500 sm:hidden">{{ student.admission_number }}</p>
          </div>

          <p class="hidden w-[11.5rem] pr-4 font-mono text-sm text-gray-600 sm:block">{{ student.admission_number }}</p>

          <span :class="['badge', student.gender === 'Female' ? 'badge-f' : 'badge-m']">{{ student.gender }}</span>

          <svg class="chevron mr-1 hidden h-4 w-4 shrink-0 text-gray-400 sm:block" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
        </li>
      </ul>

      <!-- Empty: no students at all -->
      <div v-else-if="students.length === 0" class="flex flex-col items-center px-6 py-16 text-center">
        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-50)] text-[var(--brand)]">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M10 11a4 4 0 100-8 4 4 0 000 8zM21 20v-1a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">No students in {{ className }} yet</h2>
        <p class="mt-1 max-w-xs text-sm text-gray-500">Enrol the first student to start building this class roster.</p>
        <button type="button" class="press mt-5 min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]" @click="openAddModal">Add student</button>
      </div>

      <!-- Empty: filters hide everything -->
      <div v-else class="flex flex-col items-center px-6 py-14 text-center">
        <h2 class="text-base font-semibold text-gray-900">No matching students</h2>
        <p class="mt-1 text-sm text-gray-500">Try a different name or clear the filters.</p>
        <button type="button" class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline" @click="clearFilters">Clear filters</button>
      </div>
    </section>

    <!-- Selection dock (translucent material, anchored to the bottom edge) -->
    <Transition name="dock">
      <div v-if="selectedIds.length > 0" class="dock-wrap">
        <div class="dock" role="region" aria-label="Bulk actions">
          <div class="flex items-center gap-2">
            <span class="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tabular-nums">{{ selectedIds.length }} selected</span>
            <button type="button" class="press min-h-[44px] rounded-lg px-2 text-xs font-medium text-white/80 underline hover:text-white" @click="selectedIds = []">Clear</button>
          </div>

          <div class="flex w-full items-center gap-2 sm:w-auto">
            <label for="target-class" class="sr-only">Move selected students to class</label>
            <select id="target-class" v-model="targetClass" class="h-11 min-w-0 flex-1 rounded-xl bg-white px-3 text-sm font-medium text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex-none">
              <option value="" disabled>Move to class…</option>
              <option v-for="c in availableTargetClasses" :key="c" :value="c">{{ c }}</option>
            </select>
            <button
              type="button"
              class="press min-h-[44px] whitespace-nowrap rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!targetClass || isPromoting"
              @click="showConfirm = true"
            >
              {{ isPromoting ? 'Moving…' : 'Promote' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Add student modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showAddModal" class="modal-root" @mousedown.self="showAddModal = false">
          <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="add-title">
            <div class="flex items-center justify-between bg-[var(--brand)] px-5 py-3 sm:px-6">
              <h2 id="add-title" class="text-lg font-semibold text-white">Register new student</h2>
              <button type="button" class="press -mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label="Close" @click="showAddModal = false">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <form class="space-y-4 p-5 sm:p-6" @submit.prevent="addStudent">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="first-name" class="label">First name</label>
                  <input id="first-name" ref="firstNameInput" v-model="newStudent.first_name" type="text" required autocomplete="off" class="field h-11 w-full px-3" />
                </div>
                <div>
                  <label for="last-name" class="label">Last name</label>
                  <input id="last-name" v-model="newStudent.last_name" type="text" required autocomplete="off" class="field h-11 w-full px-3" />
                </div>
              </div>

              <div>
                <label for="admission-number" class="label">Admission number</label>
                <input id="admission-number" v-model="newStudent.admission_number" type="text" required autocomplete="off" placeholder="e.g. TC/2026/001" class="field h-11 w-full px-3 font-mono" />
                <p class="mt-1.5 text-xs text-gray-500">Enrolling into <strong class="font-semibold text-gray-700">{{ className }}</strong></p>
              </div>

              <fieldset>
                <legend class="label">Gender</legend>
                <div class="segmented w-full">
                  <label v-for="g in ['Male', 'Female']" :key="g" class="flex-1">
                    <input v-model="newStudent.gender" type="radio" name="gender" :value="g" class="peer sr-only" />
                    <span class="segmented-btn flex w-full cursor-pointer justify-center peer-checked:bg-white peer-checked:text-[var(--brand)] peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)]">{{ g }}</span>
                  </label>
                </div>
              </fieldset>

              <div class="flex justify-end gap-2 pt-2">
                <button type="button" class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100" @click="showAddModal = false">Cancel</button>
                <button type="submit" :disabled="isSubmitting" class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50">
                  {{ isSubmitting ? 'Saving…' : 'Register' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>

      <!-- Promote confirmation -->
      <Transition name="modal">
        <div v-if="showConfirm" class="modal-root" @mousedown.self="showConfirm = false">
          <div class="modal-panel max-w-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-desc">
            <div class="p-5 sm:p-6">
              <h2 id="confirm-title" class="text-lg font-semibold text-gray-900">Move {{ selectedIds.length }} {{ selectedIds.length === 1 ? 'student' : 'students' }}?</h2>
              <p id="confirm-desc" class="mt-2 text-sm text-gray-600">
                From <strong class="font-semibold">{{ className }}</strong> to <strong class="font-semibold">{{ targetClass }}</strong>. You can move them back from the new class at any time.
              </p>
              <div class="mt-6 flex justify-end gap-2">
                <button type="button" class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100" @click="showConfirm = false">Cancel</button>
                <button type="button" :disabled="isPromoting" class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50" @click="bulkPromote">
                  {{ isPromoting ? 'Moving…' : 'Move students' }}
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

const route = useRoute()
const className = route.params.id

const allClasses = [
  'Playgroup', 'Nursery 1', 'Nursery 2', 'Reading Readiness',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6',
  'Graduated'
]

// Safe Toast Fallback
const toastComposable = useToast ? useToast() : null
const showToast = toastComposable?.showToast || ((msg) => alert(msg))

// --- State ---
const showAddModal = ref(false)
const showConfirm = ref(false)
const isSubmitting = ref(false)
const isPromoting = ref(false)
const selectedIds = ref([])
const search = ref('')
const genderFilter = ref('all')
const animateRows = ref(true) // entrance stagger plays once, then never again (frequency of use)
const addBtn = ref(null)
const firstNameInput = ref(null)

const genderOptions = [
  { label: 'All', value: 'all' },
  { label: 'Boys', value: 'Male' },
  { label: 'Girls', value: 'Female' }
]

// Auto-select the next logical class in the list
const currentIndex = allClasses.indexOf(className)
const defaultNextClass = currentIndex !== -1 && currentIndex < allClasses.length - 1
  ? allClasses[currentIndex + 1]
  : ''
const targetClass = ref(defaultNextClass)

const availableTargetClasses = computed(() => allClasses.filter(c => c !== className))

// --- Data ---
const { data, refresh, error } = await useFetch('/api/admin/class-details', {
  params: { class_name: className }
})

const students = computed(() => data.value?.students || [])
const boysCount = computed(() => students.value.filter(s => s.gender === 'Male').length)
const girlsCount = computed(() => students.value.filter(s => s.gender === 'Female').length)

const visibleStudents = computed(() => {
  const q = search.value.trim().toLowerCase()
  return students.value.filter(s => {
    if (genderFilter.value !== 'all' && s.gender !== genderFilter.value) return false
    if (!q) return true
    return `${s.first_name} ${s.last_name} ${s.admission_number}`.toLowerCase().includes(q)
  })
})

// Drop selections for students that are no longer in this class (e.g. after a refresh)
watch(students, (list) => {
  const ids = new Set(list.map(s => s.id))
  selectedIds.value = selectedIds.value.filter(id => ids.has(id))
})

// --- Selection ---
const isSelected = (id) => selectedIds.value.includes(id)

const isAllSelected = computed(() =>
  visibleStudents.value.length > 0 && visibleStudents.value.every(s => isSelected(s.id))
)
const someSelected = computed(() =>
  !isAllSelected.value && visibleStudents.value.some(s => isSelected(s.id))
)

const toggleSelectAll = () => {
  const visibleIds = visibleStudents.value.map(s => s.id)
  if (isAllSelected.value) {
    const drop = new Set(visibleIds)
    selectedIds.value = selectedIds.value.filter(id => !drop.has(id))
  } else {
    selectedIds.value = [...new Set([...selectedIds.value, ...visibleIds])]
  }
}

const clearFilters = () => {
  search.value = ''
  genderFilter.value = 'all'
}

const initials = (s) => `${(s.first_name || '?')[0]}${(s.last_name || '')[0] || ''}`.toUpperCase()

// --- Add student form ---
const newStudent = ref({ first_name: '', last_name: '', admission_number: '', gender: 'Male' })

const openAddModal = () => {
  newStudent.value = { first_name: '', last_name: '', admission_number: '', gender: 'Male' }
  showAddModal.value = true
}

// --- Accessibility: focus, Escape, scroll lock ---
const anyModalOpen = computed(() => showAddModal.value || showConfirm.value)

watch(showAddModal, async (open) => {
  await nextTick()
  if (open) firstNameInput.value?.focus()
  else addBtn.value?.focus()
})

watch(anyModalOpen, (open) => {
  if (typeof document !== 'undefined') document.body.style.overflow = open ? 'hidden' : ''
})

const onKeydown = (e) => {
  if (e.key !== 'Escape') return
  if (showConfirm.value) showConfirm.value = false
  else if (showAddModal.value) showAddModal.value = false
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  setTimeout(() => { animateRows.value = false }, 900)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

// --- Actions ---

// CREATE STUDENT
const addStudent = async () => {
  isSubmitting.value = true
  try {
    await $fetch('/api/admin/student-manage', {
      method: 'POST',
      body: {
        ...newStudent.value,
        first_name: newStudent.value.first_name.trim(),
        last_name: newStudent.value.last_name.trim(),
        admission_number: newStudent.value.admission_number.trim(),
        class_level: className,
        action: 'create'
      }
    })

    await refresh()
    showToast('Student registered successfully', 'success')
    showAddModal.value = false
  } catch (err) {
    showToast(err.data?.message || 'Failed to add student', 'error')
  } finally {
    isSubmitting.value = false
  }
}

// BATCH PROMOTE STUDENTS (confirmed from the in-page dialog)
const bulkPromote = async () => {
  if (!selectedIds.value.length || !targetClass.value) return

  isPromoting.value = true
  try {
    const res = await $fetch('/api/admin/student-manage', {
      method: 'POST',
      body: {
        ids: selectedIds.value,
        new_class: targetClass.value,
        action: 'bulk_move'
      }
    })

    selectedIds.value = []
    showConfirm.value = false
    await refresh()
    showToast(res.message || 'Students promoted successfully', 'success')
  } catch (err) {
    showToast(err.data?.message || 'Batch promotion failed', 'error')
  } finally {
    isPromoting.value = false
  }
}
</script>

<style scoped>
/* ---------- Design tokens ---------- */
.class-page {
  --brand: #09033b;
  --brand-hover: #170e63;
  --brand-50: #f2f1fa;
  --brand-100: #e4e2f5;
  --ease-out: cubic-bezier(0.32, 0.72, 0, 1); /* decelerating, spring-like settle with no overshoot */
  --radius-card: 1rem;
}

.display {
  line-height: 1.05;
  letter-spacing: -0.02em; /* tighter tracking at display size */
  font-optical-sizing: auto;
}

/* ---------- Press feedback: instant, on :active ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

/* ---------- Stats ---------- */
.stat-tile {
  display: flex;
  min-width: 5.25rem;
  flex-direction: column;
  justify-content: center;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 0.5rem 1rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04);
}

/* ---------- Inputs ---------- */
.label {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #4b5563;
}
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

.check {
  width: 1.125rem;
  height: 1.125rem;
  cursor: pointer;
  border-radius: 0.3rem;
  border: 1px solid #9ca3af;
  accent-color: var(--brand);
}
.check:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

/* ---------- Segmented control ---------- */
.segmented {
  display: inline-flex;
  gap: 2px;
  border-radius: 0.75rem;
  background: #eceef2;
  padding: 3px;
}
.segmented-btn {
  min-height: 38px;
  border-radius: 0.6rem;
  padding: 0 1rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #4b5563;
  align-items: center;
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
button.segmented-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* ---------- Rows ---------- */
.student-row { transition: background-color 150ms ease-out; }
.student-row:hover { background: var(--brand-50); }
.student-row.is-selected {
  background: var(--brand-100);
  box-shadow: inset 3px 0 0 var(--brand);
}
.student-row:active { background: var(--brand-100); }

.avatar {
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: var(--brand-50);
  color: var(--brand);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.student-row.is-selected .avatar { background: var(--brand); color: #fff; }

.chevron { transition: transform 200ms var(--ease-out), color 150ms ease-out; }
.student-row:hover .chevron { transform: translateX(3px); color: var(--brand); }

.badge {
  border-radius: 9999px;
  padding: 0.2rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.badge-m { background: #dbeafe; color: #1d4ed8; }
.badge-f { background: #fce7f3; color: #be185d; }

/* Stagger entrance, first paint only */
.row-in { animation: row-in 420ms var(--ease-out) both; animation-delay: calc(min(var(--i), 12) * 25ms); }
@keyframes row-in {
  from { opacity: 0; transform: translateY(6px); }
}

/* ---------- Selection dock (translucent material) ---------- */
.dock-wrap {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  justify-content: center;
  padding: 0 1rem max(1rem, env(safe-area-inset-bottom));
  pointer-events: none;
}
.dock {
  pointer-events: auto;
  display: flex;
  width: 100%;
  max-width: 44rem;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: 1.25rem;
  border-top: 1px solid rgb(255 255 255 / 0.25); /* light catching the top edge */
  background: rgb(9 3 59 / 0.88);
  padding: 0.75rem 0.875rem;
  color: #fff;
  box-shadow: 0 12px 40px rgb(9 3 59 / 0.35), 0 2px 6px rgb(0 0 0 / 0.2);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
}
@media (min-width: 640px) {
  .dock { flex-direction: row; align-items: center; }
}

/* Materialize in, leave along the same path it arrived */
.dock-enter-active { transition: transform 380ms var(--ease-out), opacity 220ms ease-out, filter 380ms var(--ease-out); }
.dock-leave-active { transition: transform 240ms var(--ease-out), opacity 180ms ease-out, filter 240ms var(--ease-out); }
.dock-enter-from, .dock-leave-to { opacity: 0; transform: translateY(24px) scale(0.97); filter: blur(6px); }

/* ---------- Modals ---------- */
.modal-root {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(9 3 59 / 0.5); /* scrim */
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
  .row-in { animation: none; }
  .press:active:not(:disabled) { transform: none; }
  .chevron, .student-row:hover .chevron { transform: none; transition: none; }
  .dock-enter-active, .dock-leave-active,
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active .modal-panel, .modal-leave-active .modal-panel { transition: opacity 150ms ease; }
  .dock-enter-from, .dock-leave-to,
  .modal-enter-from .modal-panel, .modal-leave-to .modal-panel { transform: none; filter: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .dock { background: #09033b; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .modal-root { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .student-row.is-selected { box-shadow: inset 4px 0 0 var(--brand); }
  .badge-m, .badge-f { border: 1px solid currentColor; }
}
</style>