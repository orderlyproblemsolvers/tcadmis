<template>
  <div class="results-page min-h-screen bg-gray-50 p-4 pb-36 font-sans md:p-8 md:pb-36">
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

    <div class="mx-auto max-w-7xl">
      <!-- Header -->
      <header class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <nav aria-label="Breadcrumb" class="mb-2 flex flex-wrap items-center gap-1 text-sm text-gray-500">
            <button
              type="button"
              class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
              @click="confirmExit('/teacher/dashboard')"
            >
              Overview
            </button>
            <template v-if="studentInfo?.class_level">
              <span class="text-gray-300" aria-hidden="true">/</span>
              <button
                type="button"
                class="press inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                @click="confirmExit(`/teacher/class/${encodeURIComponent(studentInfo.class_level)}`)"
              >
                {{ studentInfo.class_level }}
              </button>
            </template>
            <span class="text-gray-300" aria-hidden="true">/</span>
            <span class="px-1 font-semibold text-gray-900" aria-current="page">Result entry</span>
          </nav>

          <h1 class="display text-3xl font-semibold text-[var(--brand)] sm:text-4xl">Result entry</h1>
          <div v-if="studentInfo" class="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span class="font-semibold text-gray-900">{{ studentInfo.first_name }} {{ studentInfo.last_name }}</span>
            <span class="rounded-md border border-gray-200 bg-white px-2 py-0.5 font-mono text-xs text-gray-600">
              {{ studentInfo.admission_number }}
            </span>
          </div>
          <div v-else class="skeleton mt-2 h-5 w-48" aria-hidden="true"></div>
        </div>

        <!-- Session & Term Selectors -->
        <div class="flex flex-wrap items-end gap-3">
          <div>
            <label for="res-session" class="label">Session</label>
            <select id="res-session" v-model="formData.session" class="field h-11 px-3 font-semibold">
              <option>2026/2027</option>
              <option>2025/2026</option>
            </select>
          </div>
          <div>
            <label for="res-term" class="label">Term</label>
            <select id="res-term" v-model="formData.term" class="field h-11 px-3 font-semibold">
              <option>1st Term</option>
              <option>2nd Term</option>
              <option>3rd Term</option>
            </select>
          </div>
        </div>
      </header>

      <!-- Tab Switcher -->
      <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="segmented self-start" role="tablist" aria-label="Result sections">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'academic'"
            :class="['segmented-btn', activeTab === 'academic' && 'is-active']"
            @click="activeTab = 'academic'"
          >
            1. Academic scores
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'remarks'"
            :class="['segmented-btn', activeTab === 'remarks' && 'is-active']"
            @click="activeTab = 'remarks'"
          >
            2. Report data &amp; remarks
          </button>
        </div>

        <!-- Quick Status Pills -->
        <div v-if="!loadingData" class="flex flex-wrap items-center gap-2 text-xs">
          <span class="rounded-full border border-gray-200 bg-white px-3 py-1 font-semibold tabular-nums text-gray-700">
            {{ scoredSubjectsCount }} / {{ formData.academics.length }} subjects scored
          </span>
          <span
            v-if="invalidCount > 0"
            role="alert"
            class="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 font-semibold tabular-nums text-red-700"
          >
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.warn" />
            </svg>
            {{ invalidCount }} out of range
          </span>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loadingData" class="card space-y-3 p-5 sm:p-6" aria-busy="true" aria-label="Fetching result records">
        <div class="skeleton h-10 w-full"></div>
        <div v-for="n in 8" :key="n" class="skeleton h-9 w-full"></div>
      </div>

      <!-- Main Panels -->
      <div v-else>
        <!-- TAB 1: ACADEMIC SCORES -->
        <section v-show="activeTab === 'academic'" class="card overflow-hidden" aria-label="Academic scores table">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
            <span class="flex items-center gap-2">
              <svg class="h-4 w-4 shrink-0 text-blue-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.info" />
              </svg>
              <span>Use <strong>Arrow keys</strong> to move, <strong>Enter</strong> to go down, and <strong>Ctrl/Cmd + S</strong> to save.</span>
            </span>
          </div>

          <div class="custom-scrollbar relative max-h-[68vh] overflow-auto">
            <table class="min-w-full border-collapse">
              <thead class="sticky top-0 z-20 bg-gray-50 shadow-xs">
                <tr>
                  <th class="sticky left-0 z-30 w-56 border-b border-r border-gray-200 bg-gray-50 px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-600 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] sm:w-64">
                    Subject
                  </th>
                  <th
                    v-for="(h, i) in headers"
                    :key="i"
                    class="w-20 border-b border-gray-200 px-2 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-gray-600"
                  >
                    {{ h.label }}
                    <span class="block font-mono text-[10px] font-medium text-gray-400">({{ h.max }})</span>
                  </th>
                  <th class="w-24 border-b border-blue-200 bg-blue-50/70 px-2 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-blue-900">
                    Exam
                    <span class="block font-mono text-[10px] font-medium text-blue-500">(60)</span>
                  </th>
                  <th class="w-24 border-b border-gray-200 px-4 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-gray-800">
                    Total
                    <span class="block font-mono text-[10px] font-medium text-gray-400">(100)</span>
                  </th>
                </tr>
              </thead>

              <tbody class="divide-y divide-gray-100 bg-white">
                <tr
                  v-for="(row, rIndex) in formData.academics"
                  :key="row.subject"
                  :class="focusedRow === rIndex ? 'bg-amber-50/70' : 'hover:bg-gray-50/80'"
                  class="transition-colors"
                >
                  <td class="sticky left-0 z-10 border-r border-gray-200 bg-inherit px-4 py-2 text-xs font-semibold text-gray-800 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.05)]">
                    {{ row.subject }}
                  </td>

                  <td
                    v-for="(field, cIndex) in fieldKeys"
                    :key="field"
                    :class="field === 'exam' ? 'bg-blue-50/30' : ''"
                    class="p-1"
                  >
                    <input
                      :id="`cell-${rIndex}-${cIndex}`"
                      v-model="row[field]"
                      type="number"
                      inputmode="decimal"
                      min="0"
                      :max="getMax(field)"
                      placeholder="–"
                      :aria-label="`${row.subject} ${field}`"
                      class="score-input"
                      :class="[
                        !validateScore(row[field], getMax(field)) && 'is-invalid',
                        field === 'exam' && 'text-blue-900'
                      ]"
                      @focus="focusedRow = rIndex"
                      @blur="focusedRow = -1"
                      @keydown="(e) => handleKeyNav(e, rIndex, cIndex)"
                      @input="markDirty"
                    />
                  </td>

                  <td class="px-4 py-2 text-center text-sm font-bold tabular-nums">
                    <span :class="getTotalColor(calculateTotal(row))">
                      {{ calculateTotal(row) === '' ? '–' : calculateTotal(row) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- TAB 2: REPORT DATA & REMARKS -->
        <section v-show="activeTab === 'remarks'" class="card space-y-8 p-5 sm:p-8" aria-label="Report data and remarks">
          <fieldset class="space-y-4">
            <legend class="section-legend">Performance metrics</legend>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label for="m-absent" class="label !text-red-700">Days absent</label>
                <input
                  id="m-absent"
                  v-model.number="formData.summary.days_absent"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  class="field h-11 w-full border-red-200 px-3 font-semibold tabular-nums text-red-700 focus:border-red-600"
                  @input="markDirty"
                />
              </div>

              <div>
                <label for="m-paces" class="label">Total PACEs completed</label>
                <input
                  id="m-paces"
                  v-model="formData.summary.total_paces"
                  type="text"
                  class="field h-11 w-full px-3 tabular-nums"
                  @input="markDirty"
                />
              </div>

              <div>
                <label for="m-avg" class="label">PACE average</label>
                <input
                  id="m-avg"
                  v-model="formData.summary.pace_average"
                  type="text"
                  class="field h-11 w-full px-3 tabular-nums"
                  @input="markDirty"
                />
              </div>

              <div>
                <label for="m-next" class="label">Next term begins</label>
                <input
                  id="m-next"
                  v-model="formData.summary.next_term_begins"
                  type="date"
                  class="field h-11 w-full px-3"
                  @input="markDirty"
                />
              </div>
            </div>
          </fieldset>

          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Term remarks</legend>
            <div>
              <label for="c-teacher" class="label">Class teacher’s comment</label>
              <textarea
                id="c-teacher"
                v-model="formData.comments.teacher"
                rows="3"
                class="field w-full px-3 py-2.5"
                @input="markDirty"
              ></textarea>
            </div>
            <div>
              <label for="c-principal" class="label">Head teacher’s comment</label>
              <textarea
                id="c-principal"
                v-model="formData.comments.principal"
                rows="3"
                class="field w-full px-3 py-2.5"
                @input="markDirty"
              ></textarea>
            </div>
          </fieldset>
        </section>
      </div>
    </div>

    <!-- Floating Action Dock -->
    <div class="dock-wrap md:left-64">
      <div class="dock" role="region" aria-label="Save results">
        <div class="flex items-center gap-2.5">
          <span
            class="h-2 w-2 rounded-full"
            :class="isDirty ? 'bg-amber-400' : 'bg-emerald-400'"
            aria-hidden="true"
          ></span>
          <p class="text-sm font-medium" aria-live="polite">
            {{ isDirty ? 'Unsaved changes' : 'All changes saved' }}
          </p>
        </div>

        <div class="flex w-full gap-2 sm:w-auto">
          <button
            type="button"
            :disabled="saving || loadingData"
            class="press min-h-[44px] flex-1 rounded-xl bg-white/15 px-4 text-sm font-semibold text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50 sm:flex-none"
            @click="resetForm(true)"
          >
            Reset
          </button>
          <button
            type="button"
            :disabled="saving || loadingData || !isDirty"
            class="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-emerald-950 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            @click="saveResults"
          >
            <svg v-if="saving" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
              <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            {{ saving ? 'Saving…' : 'Save changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeRouteLeave } from 'vue-router'

definePageMeta({ layout: 'teacher' })

const route = useRoute()
const router = useRouter()
const studentId = route.params.id

const icons = {
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  info: 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z'
}

// --- 1. INITIAL FETCH ---
const { data: student } = await useFetch(`/api/teacher/student-details?id=${studentId}`)
const studentInfo = computed(() => student.value?.student || null)

// --- 2. CONSTANTS & HELPERS ---
const LOWER_CLASS_SUBJECTS = [
  'Maths PACES', 'English PACES', 'Science PACES', 'Soc. Stud. PACES', 'Literature PACES',
  'World Building', 'Literacy', 'Numeracy', 'Rhymes', 'Social Studies', 'Health Education',
  'Elementary Science', 'Computer', 'French', 'Music', 'Writing', 'Civic Education',
  'Moral Instructions', 'Fine Arts', 'Bible Memory'
]
const UPPER_CLASS_SUBJECTS = [
  'Maths PACES', 'English PACES', 'Science PACES', 'Soc. Stud PACES', 'Literature PACES',
  'World Building', 'Nigerian Maths', 'English Language', 'BST- Basic Sci & Tech',
  'BST- PHE', 'BST-Comp Science', 'NV-Soc. Studies', 'NV- Civic/Sec. Edu.', 'C.R.K',
  'PVS- Agric. Science', 'PVS- Home Economics', 'French', 'Vocational Apt.',
  'Verbal Reasoning', 'Quantitative Apt.', 'History', 'Bible memory'
]

const getSubjectsForClass = (className) => {
  if (!className) return UPPER_CLASS_SUBJECTS
  const lower = className.toLowerCase()
  if (lower.includes('playgroup') || lower.includes('nursery') || lower.includes('reading readiness') || lower.includes('creche')) {
    return LOWER_CLASS_SUBJECTS
  }
  return UPPER_CLASS_SUBJECTS
}

const generateBlankAcademics = () => {
  const subjects = getSubjectsForClass(studentInfo.value?.class_level || '')
  return subjects.map((subject) => ({
    subject, ca1: '', ca2: '', assignment: '', class_ex: '', affective: '', psychomotor: '', exam: ''
  }))
}

// --- 3. STATE ---
const activeTab = ref('academic')
const saving = ref(false)
const loadingData = ref(false)
const focusedRow = ref(-1)
const isDirty = ref(false)

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimer
const showToast = (msg, type = 'success') => {
  clearTimeout(toastTimer)
  toastMessage.value = msg
  toastType.value = type
  toastTimer = setTimeout(() => { toastMessage.value = '' }, 3500)
}

const formData = ref({
  session: '2026/2027',
  term: '1st Term',
  class_level: '',
  academics: generateBlankAcademics(),
  summary: {
    total_paces: '',
    pace_average: '',
    reading_comprehension: '',
    next_term_begins: '',
    days_absent: 0
  },
  comments: { teacher: '', principal: '' }
})

// --- 4. NAVIGATION LOGIC ---
const fieldKeys = ['ca1', 'ca2', 'assignment', 'class_ex', 'affective', 'psychomotor', 'exam']
const headers = [
  { label: '1st CA', max: 20 },
  { label: '2nd CA', max: 20 },
  { label: 'Assign', max: 10 },
  { label: 'Class Ex', max: 10 },
  { label: 'Affective', max: 10 },
  { label: 'Psych', max: 10 }
]

const handleKeyNav = (e, rIndex, cIndex) => {
  let nextRow = rIndex
  let nextCol = cIndex

  switch (e.key) {
    case 'ArrowRight': nextCol++; break
    case 'ArrowLeft': nextCol--; break
    case 'ArrowUp':
      e.preventDefault()
      nextRow--
      break
    case 'ArrowDown':
    case 'Enter':
      e.preventDefault()
      nextRow++
      break
    default: return
  }

  const totalRows = formData.value.academics.length
  const totalCols = fieldKeys.length

  if (nextRow >= 0 && nextRow < totalRows && nextCol >= 0 && nextCol < totalCols) {
    const el = document.getElementById(`cell-${nextRow}-${nextCol}`)
    if (el) el.focus()
  }
}

// --- 5. VALIDATION & CALCULATIONS ---
const getMax = (field) => {
  if (field === 'exam') return 60
  if (field === 'ca1' || field === 'ca2') return 20
  return 10
}

const validateScore = (val, max) => {
  if (val === '' || val === null || val === undefined) return true
  const num = Number(val)
  return !Number.isNaN(num) && num >= 0 && num <= max
}

const calculateTotal = (row) => {
  const isEmpty = fieldKeys.every((key) => row[key] === '' || row[key] === null || row[key] === undefined)
  if (isEmpty) return ''
  const val = (n) => (n === '' || n === null || n === undefined) ? 0 : Number(n)
  return val(row.ca1) + val(row.ca2) + val(row.assignment) + val(row.class_ex) +
         val(row.affective) + val(row.psychomotor) + val(row.exam)
}

const getTotalColor = (val) => {
  if (val === '') return 'text-gray-300'
  if (val > 100) return 'rounded bg-red-100 px-2 py-0.5 text-red-700'
  return val < 40 ? 'text-red-600' : 'text-emerald-700'
}

const scoredSubjectsCount = computed(() =>
  formData.value.academics.filter((row) => calculateTotal(row) !== '').length
)

const invalidCount = computed(() => {
  let count = 0
  for (const row of formData.value.academics) {
    for (const field of fieldKeys) {
      if (!validateScore(row[field], getMax(field))) count++
    }
  }
  return count
})

// --- 6. API ACTIONS ---
const fetchExistingResults = async () => {
  loadingData.value = true
  isDirty.value = false
  try {
    const data = await $fetch('/api/teacher/results', {
      method: 'GET',
      params: { student_id: studentId, session: formData.value.session, term: formData.value.term }
    })
    const subjectList = getSubjectsForClass(studentInfo.value?.class_level || '')

    if (data.found && data.academics.length > 0) {
      const savedMap = new Map(data.academics.map((item) => [item.subject, item]))
      formData.value.academics = subjectList.map((subjectName) => {
        if (savedMap.has(subjectName)) {
          const s = savedMap.get(subjectName)
          return {
            subject: subjectName,
            ca1: s.ca1, ca2: s.ca2, assignment: s.assignment, class_ex: s.class_ex,
            affective: s.affective, psychomotor: s.psychomotor, exam: s.exam
          }
        }
        return { subject: subjectName, ca1: '', ca2: '', assignment: '', class_ex: '', affective: '', psychomotor: '', exam: '' }
      })
      formData.value.summary = {
        ...formData.value.summary,
        ...data.summary,
        next_term_begins: data.summary?.next_term_begins?.split('T')[0] || ''
      }
      formData.value.comments = data.comments || { teacher: '', principal: '' }
    } else {
      resetForm(false)
    }
  } catch {
    showToast('Error loading records', 'error')
  } finally {
    loadingData.value = false
  }
}

const saveResults = async () => {
  if (saving.value || loadingData.value) return
  saving.value = true
  try {
    const payload = {
      ...formData.value,
      student_id: studentId,
      class_level: studentInfo.value?.class_level || 'Unknown'
    }
    await $fetch('/api/teacher/results', { method: 'POST', body: payload })
    isDirty.value = false
    showToast('Results saved', 'success')
  } catch (err) {
    showToast(err.data?.message || 'Failed to save results', 'error')
  } finally {
    saving.value = false
  }
}

const resetForm = (fullReload = true) => {
  formData.value.academics = generateBlankAcademics()
  formData.value.summary = { total_paces: '', pace_average: '', reading_comprehension: '', next_term_begins: '', days_absent: 0 }
  formData.value.comments = { teacher: '', principal: '' }
  isDirty.value = false
  if (fullReload) fetchExistingResults()
}

// --- 7. WATCHERS & LIFECYCLE ---
watch(student, (newVal) => {
  if (newVal?.student) {
    if (!formData.value.academics.length || formData.value.academics[0].subject === 'Maths PACES') {
      formData.value.academics = generateBlankAcademics()
    }
  }
}, { immediate: true })

watch(() => [formData.value.session, formData.value.term], () => {
  fetchExistingResults()
}, { immediate: true })

const markDirty = () => { isDirty.value = true }

const confirmExit = (to) => {
  if (isDirty.value && !confirm('You have unsaved changes. Leave anyway?')) return
  router.push(to)
}

const onBeforeUnload = (e) => {
  if (isDirty.value) {
    e.preventDefault()
    e.returnValue = ''
  }
}

const onKeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    if (isDirty.value) saveResults()
  }
}

onMounted(() => {
  window.addEventListener('beforeunload', onBeforeUnload)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', onBeforeUnload)
  window.removeEventListener('keydown', onKeydown)
  clearTimeout(toastTimer)
})

onBeforeRouteLeave(() => {
  if (isDirty.value && !confirm('You have unsaved changes. Leave anyway?')) return false
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.results-page {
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
.press:active:not(:disabled) { transform: scale(0.97); }

/* ---------- Form & Segmented ---------- */
.section-legend {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6b7280;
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

.field {
  border-radius: 0.75rem;
  border: 1px solid #d1d5db;
  background: #fff;
  font-size: 0.875rem;
  color: #111827;
  transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
}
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
  padding: 0 1rem;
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

/* ---------- Score Inputs ---------- */
.score-input {
  height: 2.5rem;
  width: 100%;
  border-radius: 0.5rem;
  border: 1px solid transparent;
  background: transparent;
  text-align: center;
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #111827;
  transition: border-color 120ms ease-out, background-color 120ms ease-out, box-shadow 120ms ease-out;
}
.score-input::placeholder { color: #d1d5db; }
.score-input:hover { border-color: #d1d5db; background: #fff; }
.score-input:focus {
  outline: none;
  border-color: var(--brand);
  background: #fff;
  box-shadow: 0 0 0 3px rgb(9 3 59 / 0.15);
}
.score-input.is-invalid {
  border-color: #ef4444;
  background: #fef2f2;
  color: #b91c1c;
}

/* ---------- Dock ---------- */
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
  max-width: 42rem;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: 1.25rem;
  border-top: 1px solid rgb(255 255 255 / 0.25);
  background: rgb(9 3 59 / 0.9);
  padding: 0.75rem 0.875rem 0.75rem 1.125rem;
  color: #fff;
  box-shadow: 0 12px 40px rgb(9 3 59 / 0.35), 0 2px 6px rgb(0 0 0 / 0.2);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
}
@media (min-width: 640px) { .dock { flex-direction: row; align-items: center; } }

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

/* ---------- Skeleton & Scrollbar ---------- */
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

.custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #f3f4f6; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

/* ---------- Accessibility Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
  .press:active:not(:disabled) { transform: none; }
  .toast-enter-active, .toast-leave-active { transition: opacity 150ms ease; }
  .toast-enter-from, .toast-leave-to { transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .dock { background: #09033b; -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .card { border-color: #6b7280; }
}
</style>