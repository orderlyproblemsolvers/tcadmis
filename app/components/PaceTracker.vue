<template>
  <div class="pace-tracker card relative overflow-hidden font-sans">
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

    <!-- Header & Subject Tabs -->
    <div class="border-b border-gray-200 bg-gray-50/80 p-4 sm:p-5">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h3 class="flex items-center gap-2 text-base font-semibold text-[var(--brand)]">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.grid" />
            </svg>
            PACE progress
          </h3>

          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 border-gray-300 text-xs text-gray-600 sm:border-l sm:pl-4" aria-label="Score legend">
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true"></span>
              Mastered (90%+)
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-300 ring-1 ring-emerald-500/40" aria-hidden="true"></span>
              Passed (80%+)
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true"></span>
              Retake (&lt;80%)
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full border border-gray-400 bg-white" aria-hidden="true"></span>
              Pending
            </span>
          </div>
        </div>
      </div>

      <!-- Subject switcher -->
      <div
        role="tablist"
        aria-label="Subjects"
        class="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-0.5"
      >
        <button
          v-for="sub in subjects"
          :key="sub"
          type="button"
          role="tab"
          :aria-selected="activeSubject === sub"
          :class="['tab-pill press', activeSubject === sub && 'is-active']"
          @click="activeSubject = sub"
        >
          {{ sub }}
        </button>
      </div>
    </div>

    <!-- Body -->
    <div class="min-h-[380px] bg-white p-4 sm:p-6">
      <!-- Error banner -->
      <div
        v-if="error"
        role="alert"
        class="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        <span>Couldn’t load PACE records. Check your connection and try again.</span>
        <button
          type="button"
          class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline"
          @click="refresh()"
        >
          Retry
        </button>
      </div>

      <!-- Initial Loading Skeleton -->
      <div v-if="pending && !hasLoaded" class="space-y-4" aria-busy="true" aria-label="Loading PACE records">
        <div v-for="n in 3" :key="n" class="rounded-xl border border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <div class="skeleton h-5 w-36"></div>
            <div class="skeleton h-4 w-24"></div>
          </div>
          <div v-if="n === 1" class="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-12">
            <div v-for="t in 12" :key="t" class="skeleton aspect-square w-full"></div>
          </div>
        </div>
      </div>

      <!-- Curriculum Levels -->
      <div v-else class="space-y-3">
        <div
          v-for="level in curriculumLevels"
          :key="level.id"
          class="overflow-hidden rounded-xl border border-gray-200 bg-white"
        >
          <button
            type="button"
            class="press flex min-h-[52px] w-full items-center justify-between gap-3 bg-gray-50/80 px-4 py-3 text-left transition-colors hover:bg-gray-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand)]"
            :aria-expanded="isLevelOpen(level.id)"
            :aria-controls="`level-panel-${level.id}`"
            @click="toggleLevel(level.id)"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="truncate text-sm font-semibold text-gray-900">{{ level.label }}</span>
              <span class="hidden rounded-md border border-gray-200 bg-white px-2 py-0.5 font-mono text-[11px] text-gray-500 sm:inline-block">
                {{ level.range }}
              </span>
            </div>

            <div class="flex shrink-0 items-center gap-3">
              <div class="flex items-center gap-2">
                <div class="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200 sm:w-20" aria-hidden="true">
                  <div
                    class="h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out"
                    :style="{ width: `${getLevelProgress(level)}%` }"
                  ></div>
                </div>
                <span class="w-9 text-right text-xs font-semibold tabular-nums text-gray-700">
                  {{ getLevelProgress(level) }}%
                </span>
              </div>
              <svg
                class="h-4 w-4 text-gray-500 transition-transform duration-200"
                :class="isLevelOpen(level.id) ? 'rotate-180' : ''"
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
            </div>
          </button>

          <!-- Smooth Accordion Panel -->
          <div
            :id="`level-panel-${level.id}`"
            class="accordion-body"
            :class="isLevelOpen(level.id) ? 'is-open' : ''"
          >
            <div class="overflow-hidden">
              <div class="grid grid-cols-4 gap-2.5 border-t border-gray-100 p-3.5 sm:grid-cols-6 sm:p-4 md:grid-cols-12">
                <button
                  v-for="pace in level.paces"
                  :key="pace"
                  type="button"
                  :disabled="mode !== 'teacher'"
                  :aria-label="paceAriaLabel(pace)"
                  :class="['pace-tile', getPaceStyle(pace), mode === 'teacher' && 'is-interactive press']"
                  @click="handlePaceClick(pace)"
                >
                  <span class="font-mono text-[11px] font-semibold opacity-75">{{ pace }}</span>

                  <span
                    v-if="getRecord(pace)?.score !== undefined && getRecord(pace)?.score !== null"
                    class="mt-0.5 rounded bg-white/90 px-1.5 py-0.5 text-xs font-bold tabular-nums shadow-xs"
                  >
                    {{ getRecord(pace).score }}%
                  </span>
                  <span v-else class="mt-0.5 text-sm font-medium opacity-40" aria-hidden="true">
                    {{ mode === 'teacher' ? '+' : '—' }}
                  </span>

                  <!-- Completed indicator -->
                  <span
                    v-if="getRecord(pace)?.is_completed"
                    class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full shadow-xs ring-2 ring-white"
                    :class="getRecord(pace).score >= 80 ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'"
                    aria-hidden="true"
                  >
                    <svg class="h-2.5 w-2.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                      <path :d="getRecord(pace).score >= 80 ? icons.check : icons.warnMini" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Teacher Edit Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="isModalOpen" class="modal-root" @mousedown.self="closeModal">
          <div
            class="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pace-modal-title"
          >
            <div class="flex items-center justify-between bg-[var(--brand)] px-5 py-3.5 sm:px-6">
              <div>
                <h3 id="pace-modal-title" class="text-base font-semibold text-white">Update PACE</h3>
                <p class="text-xs text-white/75">{{ activeSubject }} · PACE {{ selectedPace }}</p>
              </div>
              <button
                type="button"
                class="press -mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Close"
                @click="closeModal"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form class="space-y-5 p-5 sm:p-6" @submit.prevent="saveRecord">
              <!-- Completed Switch -->
              <button
                type="button"
                role="switch"
                :aria-checked="editForm.is_completed"
                class="press flex min-h-[60px] w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                :class="editForm.is_completed ? 'border-emerald-200 bg-emerald-50/70' : 'border-gray-200 bg-gray-50'"
                @click="editForm.is_completed = !editForm.is_completed"
              >
                <div>
                  <span class="block text-sm font-semibold" :class="editForm.is_completed ? 'text-emerald-900' : 'text-gray-800'">
                    {{ editForm.is_completed ? 'Completed' : 'In progress' }}
                  </span>
                  <span class="text-xs text-gray-500">Mark this PACE as finished</span>
                </div>

                <span
                  class="flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200"
                  :class="editForm.is_completed ? 'bg-emerald-600' : 'bg-gray-300'"
                  aria-hidden="true"
                >
                  <span
                    class="h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200"
                    :class="editForm.is_completed ? 'translate-x-5' : 'translate-x-0'"
                  ></span>
                </span>
              </button>

              <!-- Score Input -->
              <div>
                <label for="pace-score" class="label">Score obtained</label>
                <div class="relative">
                  <input
                    id="pace-score"
                    ref="scoreInput"
                    v-model.number="editForm.score"
                    type="number"
                    inputmode="numeric"
                    min="0"
                    max="100"
                    placeholder="0"
                    class="field h-12 w-full pl-4 pr-10 text-lg font-semibold tabular-nums"
                  />
                  <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">%</span>
                </div>
                <p class="mt-1.5 text-xs text-gray-500">90%+ Mastered · 80–89% Passed · Below 80% Retake</p>
              </div>

              <!-- Actions -->
              <div class="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  @click="closeModal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="isSaving"
                  class="press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
                >
                  <svg v-if="isSaving" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                    <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                  </svg>
                  {{ isSaving ? 'Saving…' : 'Save changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
const props = defineProps({
  studentId: { type: String, required: true },
  mode: { type: String, required: true } // 'admin' | 'teacher'
})

const subjects = [
  'Math', 'English', 'Social Studies', 'Science',
  'Word Building', 'Creative Writing', 'Reading Readiness'
]

const icons = {
  grid: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
  chevronDown: 'M19 9l-7 7-7-7',
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  warnMini: 'M12 8v5m0 3.5h.01'
}

// --- State ---
const activeSubject = ref('Math')
const openLevels = ref(['grade_1'])
const records = ref({})
const hasLoaded = ref(false)
const isModalOpen = ref(false)
const selectedPace = ref('')
const isSaving = ref(false)
const scoreInput = ref(null)

const editForm = ref({
  score: null,
  is_completed: false
})

// --- Toast ---
const toastMessage = ref('')
const toastType = ref('success')
let toastTimer
const showToast = (msg, type = 'success') => {
  clearTimeout(toastTimer)
  toastMessage.value = msg
  toastType.value = type
  toastTimer = setTimeout(() => { toastMessage.value = '' }, 3200)
}

// --- Data Fetching ---
const apiPath = computed(() =>
  props.mode === 'admin' ? '/api/admin/paces' : '/api/teacher/paces'
)

const { data, pending, error, refresh } = useFetch(apiPath, {
  params: { student_id: props.studentId },
  lazy: true,
  server: false
})

watch(data, (newVal) => {
  if (newVal !== undefined && newVal !== null) hasLoaded.value = true
  const map = {}
  if (Array.isArray(newVal)) {
    newVal.forEach((rec) => {
      map[`${rec.subject}_${rec.pace_number}`] = rec
    })
  }
  records.value = map
}, { immediate: true })

// --- Grid Generator ---
const curriculumLevels = computed(() => {
  const levels = []

  if (['Reading Readiness', 'English'].includes(activeSubject.value)) {
    levels.push({
      id: 'rr',
      label: 'Kindergarten (RR)',
      range: 'RR01 – RR12',
      paces: Array.from({ length: 12 }, (_, i) => `RR${String(i + 1).padStart(2, '0')}`)
    })
  }

  const startPace = 1001
  for (let i = 0; i < 6; i++) {
    const start = startPace + (i * 12)
    const end = start + 11
    levels.push({
      id: `grade_${i + 1}`,
      label: `Grade ${i + 1}`,
      range: `${start} – ${end}`,
      paces: Array.from({ length: 12 }, (_, j) => String(start + j))
    })
  }
  return levels
})

// --- Helpers ---
const isLevelOpen = (id) => openLevels.value.includes(id)

const toggleLevel = (id) => {
  if (isLevelOpen(id)) {
    openLevels.value = openLevels.value.filter((x) => x !== id)
  } else {
    openLevels.value = [...openLevels.value, id]
  }
}

const getRecord = (pace) => records.value[`${activeSubject.value}_${pace}`]

const getPaceStyle = (pace) => {
  const rec = getRecord(pace)
  if (!rec) return 'tile-pending'
  if (rec.is_completed) {
    if (rec.score >= 90) return 'tile-mastered'
    if (rec.score >= 80) return 'tile-passed'
    return 'tile-retake'
  }
  return 'tile-progress'
}

const paceAriaLabel = (pace) => {
  const rec = getRecord(pace)
  if (!rec) return `PACE ${pace}, pending`
  const status = rec.is_completed
    ? (rec.score >= 90 ? 'mastered' : rec.score >= 80 ? 'passed' : 'retake')
    : 'in progress'
  const scoreText = rec.score !== null && rec.score !== undefined ? `, score ${rec.score}%` : ''
  return `PACE ${pace}, ${status}${scoreText}`
}

const getLevelProgress = (level) => {
  const total = level.paces.length
  const completed = level.paces.filter((p) => getRecord(p)?.is_completed).length
  return Math.round((completed / total) * 100)
}

// --- Modal & Actions ---
const handlePaceClick = (pace) => {
  if (props.mode !== 'teacher') return
  selectedPace.value = pace
  const rec = getRecord(pace)
  editForm.value = {
    score: rec?.score ?? null,
    is_completed: Boolean(rec?.is_completed)
  }
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
}

watch(isModalOpen, async (open) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open ? 'hidden' : ''
  }
  if (open) {
    await nextTick()
    scoreInput.value?.focus()
  }
})

const onKeydown = (e) => {
  if (e.key === 'Escape' && isModalOpen.value) closeModal()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
  clearTimeout(toastTimer)
})

const saveRecord = async () => {
  isSaving.value = true
  try {
    const payload = {
      student_id: props.studentId,
      subject: activeSubject.value,
      pace_number: selectedPace.value,
      score: editForm.value.score === '' ? null : editForm.value.score,
      is_completed: editForm.value.is_completed
    }

    await $fetch('/api/teacher/paces', {
      method: 'POST',
      body: payload
    })

    records.value[`${activeSubject.value}_${selectedPace.value}`] = { ...payload }
    closeModal()
    showToast('PACE record saved', 'success')
  } catch {
    showToast('Failed to save record', 'error')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
/* ---------- Tokens ---------- */
.pace-tracker {
  --brand: #09033b;
  --brand-hover: #170e63;
  --brand-50: #f2f1fa;
  --brand-100: #e4e2f5;
  --ease-out: cubic-bezier(0.32, 0.72, 0, 1);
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
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, border-color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

/* ---------- Subject tabs ---------- */
.tab-pill {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  white-space: nowrap;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 0 0.875rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #4b5563;
}
.tab-pill:hover {
  border-color: #d1d5db;
  color: var(--brand);
}
.tab-pill.is-active {
  border-color: var(--brand);
  background: var(--brand);
  color: #fff;
  box-shadow: 0 1px 3px rgb(9 3 59 / 0.2);
}
.tab-pill:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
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

/* ---------- PACE Tiles ---------- */
.pace-tile {
  position: relative;
  display: flex;
  aspect-ratio: 1 / 1;
  min-height: 48px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
  border: 1.5px solid transparent;
  transition: transform 120ms ease-out, border-color 150ms ease-out, box-shadow 150ms ease-out, background-color 150ms ease-out;
}
.pace-tile:disabled { cursor: default; }
.pace-tile.is-interactive:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgb(9 3 59 / 0.08);
}
.pace-tile.is-interactive:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

.tile-pending {
  border-color: #e5e7eb;
  background: #fff;
  color: #6b7280;
}
.tile-pending.is-interactive:hover {
  border-color: #93c5fd;
  color: var(--brand);
}
.tile-progress {
  border-color: #60a5fa;
  background: #eff6ff;
  color: #1e3a8a;
}
.tile-mastered {
  border-color: #10b981;
  background: #d1fae5;
  color: #064e3b;
}
.tile-passed {
  border-color: #6ee7b7;
  background: #ecfdf5;
  color: #065f46;
}
.tile-retake {
  border-color: #fbbf24;
  background: #fffbeb;
  color: #78350f;
}

/* ---------- Form ---------- */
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
  color: #111827;
  transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
}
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

/* ---------- Toast ---------- */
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

/* ---------- Modal ---------- */
.modal-root {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(9 3 59 / 0.5);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}
.modal-panel {
  width: 100%;
  max-width: 24rem;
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

/* ---------- Scrollbar & Preferences ---------- */
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
  .accordion-body { transition: none; }
  .press:active:not(:disabled),
  .pace-tile.is-interactive:hover { transform: none; }
  .toast-enter-active, .toast-leave-active,
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active .modal-panel, .modal-leave-active .modal-panel { transition: opacity 150ms ease; }
  .toast-enter-from, .toast-leave-to,
  .modal-enter-from .modal-panel, .modal-leave-to .modal-panel { transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .modal-root { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .card, .pace-tile { border-color: #6b7280; }
}
</style>