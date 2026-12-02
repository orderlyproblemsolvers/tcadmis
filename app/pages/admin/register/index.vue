<template>
  <div class="register-page mx-auto w-full max-w-5xl p-4 pb-16 font-sans sm:p-8">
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
        <nav aria-label="Breadcrumb" class="mb-2 flex items-center gap-1 text-sm text-gray-500">
          <NuxtLink
            to="/admin/dashboard"
            class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            Dashboard
          </NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <span class="px-1 font-semibold text-gray-900" aria-current="page">Register</span>
        </nav>
        <h1 class="display text-3xl font-semibold text-[var(--brand)] sm:text-4xl">Registration center</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">Enroll new students or create staff accounts.</p>
      </div>

      <!-- Mode Switcher -->
      <div class="segmented self-start md:self-auto" role="tablist" aria-label="Registration type">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'student'"
          :class="['segmented-btn', activeTab === 'student' && 'is-active']"
          @click="activeTab = 'student'"
        >
          Register student
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'teacher'"
          :class="['segmented-btn', activeTab === 'teacher' && 'is-active']"
          @click="activeTab = 'teacher'"
        >
          Register staff
        </button>
      </div>
    </header>

    <!-- Recently Created Staff Credentials Handoff Banner -->
    <Transition name="swap">
      <div
        v-if="lastCreatedStaff && activeTab === 'teacher'"
        role="status"
        class="mb-6 flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div class="min-w-0">
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-800">Account ready to share</p>
          <p class="mt-1 text-sm font-semibold text-gray-900">{{ lastCreatedStaff.full_name }}</p>
          <p class="mt-0.5 font-mono text-xs text-gray-700">
            Email: <strong>{{ lastCreatedStaff.email }}</strong> · Password: <strong>{{ lastCreatedStaff.password }}</strong>
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
            @click="copyStaffCredentials"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.copy" />
            </svg>
            Copy details
          </button>
          <button
            type="button"
            class="press flex h-11 w-11 items-center justify-center rounded-xl text-emerald-800 hover:bg-emerald-100"
            aria-label="Dismiss credentials banner"
            @click="lastCreatedStaff = null"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>
    </Transition>

    <!-- Forms -->
    <Transition name="swap" mode="out-in">
      <!-- TAB 1: STUDENT REGISTRATION -->
      <section v-if="activeTab === 'student'" key="student" class="card overflow-hidden">
        <div class="border-b border-gray-200 bg-gray-50/80 px-5 py-4 sm:px-8">
          <h2 class="text-lg font-semibold text-gray-900">New student profile</h2>
          <p class="text-xs text-gray-500">Fields marked with * are required.</p>
        </div>

        <form class="space-y-8 p-5 sm:p-8" @submit.prevent="submitStudent">
          <!-- Photo Upload -->
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-xs">
              <img v-if="studentForm.photo_url" :src="studentForm.photo_url" alt="Student passport preview" class="h-full w-full object-cover" />
              <div v-else class="flex h-full w-full flex-col items-center justify-center text-gray-400">
                <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.camera" />
                </svg>
                <span class="mt-1 text-[10px] font-semibold uppercase">No photo</span>
              </div>

              <div v-if="uploading" class="absolute inset-0 flex items-center justify-center bg-black/50 text-white" role="status" aria-label="Uploading photo">
                <svg class="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                  <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                </svg>
              </div>
            </div>

            <div>
              <p class="text-sm font-semibold text-gray-900">Student passport photo</p>
              <p class="mt-0.5 text-xs text-gray-500">JPG or PNG, up to 2MB. Optional.</p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  :disabled="uploading"
                  class="press inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 shadow-xs hover:bg-gray-50 hover:text-[var(--brand)] disabled:opacity-50"
                  @click="studentFileInput?.click()"
                >
                  {{ studentForm.photo_url ? 'Change photo' : 'Upload photo' }}
                </button>
                <button
                  v-if="studentForm.photo_url"
                  type="button"
                  class="press inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                  @click="studentForm.photo_url = ''"
                >
                  Remove
                </button>
              </div>
              <input ref="studentFileInput" type="file" accept="image/*" class="sr-only" tabindex="-1" @change="(e) => handleFileUpload(e, 'student')" />
            </div>
          </div>

          <!-- Basic Information -->
          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Basic information</legend>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label for="st-first" class="label">First name *</label>
                <input id="st-first" v-model="studentForm.first_name" type="text" required autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="st-last" class="label">Last name *</label>
                <input id="st-last" v-model="studentForm.last_name" type="text" required autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="st-adm" class="label">Admission number *</label>
                <input id="st-adm" v-model="studentForm.admission_number" type="text" required autocomplete="off" placeholder="e.g. TCAD/2026/001" class="field h-11 w-full px-3 font-mono uppercase" />
              </div>
              <div>
                <label for="st-class" class="label">Assign to class *</label>
                <select id="st-class" v-model="studentForm.class_level" required class="field h-11 w-full px-3">
                  <option value="" disabled>Select a class…</option>
                  <option v-for="cls in classes" :key="cls" :value="cls">{{ cls }}</option>
                </select>
              </div>
              <div>
                <label for="st-dob" class="label">Date of birth</label>
                <input id="st-dob" v-model="studentForm.dob" type="date" class="field h-11 w-full px-3" />
              </div>
              <div>
                <span class="label">Gender *</span>
                <div class="segmented w-full">
                  <label v-for="g in ['Male', 'Female']" :key="g" class="flex-1">
                    <input v-model="studentForm.gender" type="radio" name="st-gender" :value="g" class="peer sr-only" />
                    <span class="segmented-btn flex w-full cursor-pointer justify-center peer-checked:bg-white peer-checked:text-[var(--brand)] peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)]">
                      {{ g }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Parent Access PIN -->
            <div class="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
              <label for="st-pin" class="label !text-indigo-900">Parent access PIN *</label>
              <div class="flex flex-wrap items-center gap-2">
                <input
                  id="st-pin"
                  v-model="studentForm.access_code"
                  type="text"
                  readonly
                  required
                  class="field h-11 min-w-[140px] flex-1 bg-white px-3 text-center font-mono text-base font-bold tracking-[0.25em] text-indigo-900"
                />
                <button
                  type="button"
                  class="press inline-flex min-h-[44px] items-center rounded-xl bg-indigo-700 px-4 text-sm font-semibold text-white hover:bg-indigo-800"
                  @click="generateAccessCode"
                >
                  Regenerate
                </button>
                <button
                  type="button"
                  class="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-100"
                  @click="copyText(studentForm.access_code, 'Access PIN copied')"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="icons.copy" />
                  </svg>
                  Copy
                </button>
              </div>
              <p class="mt-1.5 text-xs text-indigo-800/80">Auto-generated for parents to check term results.</p>
            </div>
          </fieldset>

          <!-- Parent / Guardian -->
          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Parent / guardian</legend>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label for="st-p1-name" class="label">Primary contact name</label>
                <input id="st-p1-name" v-model="studentForm.parent1_name" type="text" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="st-p1-phone" class="label">Phone number</label>
                <input id="st-p1-phone" v-model="studentForm.parent1_phone" type="tel" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="st-p1-rel" class="label">Relationship</label>
                <select id="st-p1-rel" v-model="studentForm.parent1_rel" class="field h-11 w-full px-3">
                  <option value="" disabled>Select…</option>
                  <option>Father</option>
                  <option>Mother</option>
                  <option>Guardian</option>
                </select>
              </div>
            </div>
          </fieldset>

          <!-- Medical -->
          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Medical &amp; learning support</legend>
            <div>
              <label for="st-med" class="label">Allergies / medical notes</label>
              <textarea id="st-med" v-model="studentForm.allergies" rows="2" class="field w-full px-3 py-2.5"></textarea>
            </div>
            <label class="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
              <input v-model="studentForm.special_needs" type="checkbox" class="check" />
              <span class="text-sm font-medium text-amber-950">Student requires Special Needs attention</span>
            </label>
          </fieldset>

          <!-- Submit -->
          <div class="flex justify-end border-t border-gray-100 pt-6">
            <button
              type="submit"
              :disabled="loading || uploading"
              class="press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-7 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-hover)] disabled:opacity-50 sm:w-auto"
            >
              <svg v-if="loading" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
              </svg>
              {{ loading ? 'Creating profile…' : 'Create student profile' }}
            </button>
          </div>
        </form>
      </section>

      <!-- TAB 2: STAFF REGISTRATION -->
      <section v-else key="teacher" class="card overflow-hidden">
        <div class="border-b border-gray-200 bg-gray-50/80 px-5 py-4 sm:px-8">
          <h2 class="text-lg font-semibold text-gray-900">New staff profile</h2>
          <p class="text-xs text-gray-500">Fields marked with * are required.</p>
        </div>

        <form class="space-y-8 p-5 sm:p-8" @submit.prevent="submitTeacher">
          <!-- Photo Upload -->
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-50 shadow-xs">
              <img v-if="teacherForm.photo_url" :src="teacherForm.photo_url" alt="Staff photo preview" class="h-full w-full object-cover" />
              <div v-else class="flex h-full w-full flex-col items-center justify-center text-gray-400">
                <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.camera" />
                </svg>
                <span class="mt-1 text-[10px] font-semibold uppercase">No photo</span>
              </div>

              <div v-if="uploading" class="absolute inset-0 flex items-center justify-center bg-black/50 text-white" role="status" aria-label="Uploading photo">
                <svg class="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                  <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                </svg>
              </div>
            </div>

            <div>
              <p class="text-sm font-semibold text-gray-900">Staff portrait</p>
              <p class="mt-0.5 text-xs text-gray-500">JPG or PNG, up to 2MB. Optional.</p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  :disabled="uploading"
                  class="press inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 shadow-xs hover:bg-gray-50 hover:text-[var(--brand)] disabled:opacity-50"
                  @click="teacherFileInput?.click()"
                >
                  {{ teacherForm.photo_url ? 'Change photo' : 'Upload photo' }}
                </button>
                <button
                  v-if="teacherForm.photo_url"
                  type="button"
                  class="press inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                  @click="teacherForm.photo_url = ''"
                >
                  Remove
                </button>
              </div>
              <input ref="teacherFileInput" type="file" accept="image/*" class="sr-only" tabindex="-1" @change="(e) => handleFileUpload(e, 'teacher')" />
            </div>
          </div>

          <!-- Staff Details -->
          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Staff details</legend>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label for="t-name" class="label">Full name *</label>
                <input id="t-name" v-model="teacherForm.full_name" type="text" required autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="t-email" class="label">Email (login ID) *</label>
                <input id="t-email" v-model="teacherForm.email" type="email" required autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="t-phone" class="label">Phone number</label>
                <input id="t-phone" v-model="teacherForm.phone" type="tel" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="t-qual" class="label">Qualification</label>
                <select id="t-qual" v-model="teacherForm.qualification" class="field h-11 w-full px-3">
                  <option v-for="q in qualifications" :key="q" :value="q">{{ q }}</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label for="t-addr" class="label">Residential address</label>
                <textarea id="t-addr" v-model="teacherForm.address" rows="2" class="field w-full px-3 py-2.5"></textarea>
              </div>
            </div>
          </fieldset>

          <!-- Guarantor Details -->
          <fieldset class="space-y-4 border-t border-gray-100 pt-6">
            <legend class="section-legend">Guarantor details (optional)</legend>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label for="t-g-name" class="label">Guarantor name</label>
                <input id="t-g-name" v-model="teacherForm.guarantor_name" type="text" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="t-g-phone" class="label">Guarantor phone</label>
                <input id="t-g-phone" v-model="teacherForm.guarantor_phone" type="tel" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
              <div>
                <label for="t-g-rel" class="label">Relationship</label>
                <input id="t-g-rel" v-model="teacherForm.guarantor_rel" type="text" autocomplete="off" class="field h-11 w-full px-3" />
              </div>
            </div>
          </fieldset>

          <!-- Login Password -->
          <div class="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
            <label for="t-pass" class="label !text-blue-900">Set login password *</label>
            <div class="flex flex-wrap items-center gap-2">
              <input
                id="t-pass"
                v-model="teacherForm.password"
                type="text"
                required
                autocomplete="off"
                class="field h-11 min-w-[160px] flex-1 bg-white px-3 font-mono text-sm font-semibold"
              />
              <button
                type="button"
                class="press inline-flex min-h-[44px] items-center rounded-xl border border-blue-200 bg-white px-4 text-sm font-semibold text-blue-900 hover:bg-blue-100"
                @click="generatePassword"
              >
                Generate
              </button>
            </div>
            <p class="mt-1.5 text-xs text-blue-900/80">After creating the account, you’ll get a one-click button to copy and share these credentials.</p>
          </div>

          <!-- Submit -->
          <div class="flex justify-end border-t border-gray-100 pt-6">
            <button
              type="submit"
              :disabled="loading || uploading"
              class="press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-7 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-hover)] disabled:opacity-50 sm:w-auto"
            >
              <svg v-if="loading" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
              </svg>
              {{ loading ? 'Creating account…' : 'Create staff profile' }}
            </button>
          </div>
        </form>
      </section>
    </Transition>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })

const config = useRuntimeConfig()
const CLOUD_NAME = config.public?.cloudinaryCloudName || 'dkw2vy90z'
const UPLOAD_PRESET = config.public?.cloudinaryUploadPreset || 'tcad_students'

const classes = [
  'Playgroup', 'Nursery 1', 'Nursery 2', 'Reading Readiness',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'
]
const qualifications = ['NCE', 'B.Ed', 'B.Sc', 'M.Sc', 'PhD', 'SSCE']

const icons = {
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  camera: 'M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316zM16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z',
  copy: 'M11 9h7a2 2 0 012 2v7a2 2 0 01-2 2h-7a2 2 0 01-2-2v-7a2 2 0 012-2zM5 15V6a2 2 0 012-2h9'
}

// --- State ---
const activeTab = ref('student')
const loading = ref(false)
const uploading = ref(false)
const studentFileInput = ref(null)
const teacherFileInput = ref(null)
const lastCreatedStaff = ref(null)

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

// --- Generators ---
const createPin = () => String(100000 + Math.floor(Math.random() * 900000))

const studentForm = ref({
  first_name: '', last_name: '', admission_number: '', class_level: '',
  gender: 'Male', dob: '', photo_url: '',
  access_code: createPin(),
  parent1_name: '', parent1_phone: '', parent1_rel: '',
  parent2_name: '', parent2_phone: '', parent2_rel: '',
  allergies: '', special_needs: false
})

const teacherForm = ref({
  full_name: '', email: '', password: '',
  photo_url: '', phone: '', address: '', qualification: 'NCE',
  guarantor_name: '', guarantor_phone: '', guarantor_rel: ''
})

const generateAccessCode = () => {
  studentForm.value.access_code = createPin()
}

const generatePassword = () => {
  const randomPart = Math.random().toString(36).slice(-5)
  teacherForm.value.password = `${randomPart}-Tcad!`
}

const copyText = async (text, successMsg = 'Copied') => {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    showToast(successMsg, 'success')
  } catch {
    showToast('Couldn’t copy to clipboard', 'error')
  }
}

const copyStaffCredentials = () => {
  if (!lastCreatedStaff.value) return
  const { email, password } = lastCreatedStaff.value
  copyText(`Email: ${email}\nPassword: ${password}`, 'Login details copied')
}

// --- Cloudinary Upload ---
const handleFileUpload = async (event, type) => {
  const input = event.target
  if (!input.files?.length) return

  const file = input.files[0]
  input.value = ''
  if (file.size > 2 * 1024 * 1024) {
    showToast('File too large (max 2MB)', 'error')
    return
  }

  uploading.value = true
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', UPLOAD_PRESET)

  try {
    const res = await $fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData
    })
    if (type === 'student') studentForm.value.photo_url = res.secure_url
    else teacherForm.value.photo_url = res.secure_url
    showToast('Photo uploaded', 'success')
  } catch {
    showToast('Image upload failed', 'error')
  } finally {
    uploading.value = false
  }
}

// --- Submit Handlers ---
const submitStudent = async () => {
  if (!studentForm.value.access_code) {
    generateAccessCode()
  }

  loading.value = true
  try {
    await $fetch('/api/admin/student-manage', {
      method: 'POST',
      body: {
        ...studentForm.value,
        first_name: studentForm.value.first_name.trim(),
        last_name: studentForm.value.last_name.trim(),
        admission_number: studentForm.value.admission_number.trim().toUpperCase(),
        action: 'create'
      }
    })

    showToast(`Student ${studentForm.value.first_name} registered`, 'success')

    studentForm.value.first_name = ''
    studentForm.value.last_name = ''
    studentForm.value.admission_number = ''
    studentForm.value.photo_url = ''
    studentForm.value.dob = ''
    studentForm.value.allergies = ''
    studentForm.value.special_needs = false
    studentForm.value.access_code = createPin()
  } catch (err) {
    showToast(err.data?.message || 'Failed to create student', 'error')
  } finally {
    loading.value = false
  }
}

const submitTeacher = async () => {
  loading.value = true
  try {
    const payload = {
      ...teacherForm.value,
      full_name: teacherForm.value.full_name.trim(),
      email: teacherForm.value.email.trim()
    }
    await $fetch('/api/admin/users', { method: 'POST', body: payload })

    lastCreatedStaff.value = {
      full_name: payload.full_name,
      email: payload.email,
      password: payload.password
    }
    showToast('Staff account created', 'success')

    teacherForm.value = {
      full_name: '', email: '', password: '',
      photo_url: '', phone: '', address: '', qualification: 'NCE',
      guarantor_name: '', guarantor_phone: '', guarantor_rel: ''
    }
  } catch (err) {
    showToast(err.data?.message || 'Failed to create staff', 'error')
  } finally {
    loading.value = false
  }
}

onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
/* ---------- Tokens ---------- */
.register-page {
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

/* ---------- Form Controls ---------- */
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
  accent-color: var(--brand);
}
.check:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

/* ---------- Segmented Control ---------- */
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

/* ---------- Transitions ---------- */
.swap-enter-active { transition: opacity 180ms ease-out, transform 220ms var(--ease-out); }
.swap-leave-active { transition: opacity 120ms ease-in; }
.swap-enter-from { opacity: 0; transform: translateY(6px); }
.swap-leave-to { opacity: 0; }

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

/* ---------- Accessibility preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  .press:active:not(:disabled) { transform: none; }
  .swap-enter-active, .swap-leave-active,
  .toast-enter-active, .toast-leave-active { transition: opacity 150ms ease; }
  .swap-enter-from, .toast-enter-from, .toast-leave-to { transform: none; }
}
@media (prefers-contrast: more) {
  .card { border-color: #6b7280; }
}
</style>