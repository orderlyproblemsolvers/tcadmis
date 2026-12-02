<template>
  <div class="staff-page mx-auto w-full max-w-6xl p-4 pb-16 font-sans sm:p-8">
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
        <h1 class="display mt-1 text-3xl font-semibold text-[var(--brand)] sm:text-4xl">Staff directory</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">
          <span class="tabular-nums">{{ staffList.length }}</span>
          {{ staffList.length === 1 ? 'staff member' : 'staff members' }} registered
        </p>
      </div>

      <NuxtLink
        to="/admin/register"
        class="press inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 md:self-auto"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" d="M12 5v14M5 12h14" />
        </svg>
        Add staff
      </NuxtLink>
    </header>

    <!-- Load error -->
    <div
      v-if="error"
      role="alert"
      class="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span>We couldn’t load the staff directory. Check your connection and try again.</span>
      <button type="button" class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline" @click="refresh()">
        Retry
      </button>
    </div>

    <!-- Toolbar -->
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative flex-1 sm:max-w-sm">
        <label for="staff-search" class="sr-only">Search staff</label>
        <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id="staff-search"
          v-model="searchQuery"
          type="search"
          autocomplete="off"
          placeholder="Search name, email, phone, or degree…"
          class="field h-11 w-full pl-10 pr-3"
        />
      </div>

      <div v-if="roleOptions.length > 2" class="segmented self-start sm:self-auto" role="group" aria-label="Filter by role">
        <button
          v-for="opt in roleOptions"
          :key="opt.value"
          type="button"
          :aria-pressed="roleFilter === opt.value"
          :class="['segmented-btn', roleFilter === opt.value && 'is-active']"
          @click="roleFilter = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="pending" class="card divide-y divide-gray-100 overflow-hidden" aria-busy="true" aria-label="Loading staff directory">
      <div v-for="n in 5" :key="n" class="flex items-center gap-4 px-5 py-4">
        <div class="skeleton h-11 w-11 shrink-0 !rounded-full"></div>
        <div class="flex-1 space-y-2">
          <div class="skeleton h-4 w-40"></div>
          <div class="skeleton h-3 w-52"></div>
        </div>
        <div class="skeleton hidden h-6 w-16 sm:block"></div>
      </div>
    </div>

    <!-- Staff Roster -->
    <section v-else class="card overflow-hidden" aria-label="Staff list">
      <div class="flex items-center justify-between border-b border-gray-200 bg-gray-50/80 px-4 py-2.5 sm:px-5">
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span v-if="filteredStaff.length === staffList.length">Staff members</span>
          <span v-else class="tabular-nums">Showing {{ filteredStaff.length }} of {{ staffList.length }}</span>
        </p>
        <p class="hidden text-xs font-semibold uppercase tracking-wider text-gray-500 md:block">Qualification</p>
      </div>

      <ul v-if="filteredStaff.length" class="divide-y divide-gray-100">
        <li
          v-for="staff in filteredStaff"
          :key="staff.id"
          class="staff-row group relative flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
        >
          <!-- Identity & Contact -->
          <div class="flex min-w-0 flex-1 items-center gap-3.5">
            <div class="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[var(--brand-50)] ring-2 ring-white shadow-xs">
              <img
                v-if="staff.photo_url"
                :src="staff.photo_url"
                :alt="`Photo of ${staff.full_name}`"
                class="h-full w-full object-cover"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center text-xs font-bold uppercase text-[var(--brand)]"
                aria-hidden="true"
              >
                {{ initials(staff.full_name) }}
              </div>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  class="truncate text-left text-[15px] font-semibold text-gray-900 after:absolute after:inset-0 after:content-[''] group-hover:text-[var(--brand)] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[var(--brand)]"
                  @click="openEdit(staff)"
                >
                  {{ staff.full_name }}
                </button>
                <span class="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-600">
                  {{ staff.role }}
                </span>
              </div>

              <p class="mt-0.5 truncate text-xs text-gray-500">
                <span>{{ staff.email }}</span>
                <span v-if="staff.phone" class="mx-1.5 text-gray-300" aria-hidden="true">·</span>
                <span v-if="staff.phone" class="tabular-nums">{{ staff.phone }}</span>
              </p>
            </div>
          </div>

          <!-- Qualification & Action -->
          <div class="flex shrink-0 items-center gap-3">
            <span
              v-if="staff.qualification"
              class="hidden rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 sm:inline-flex"
            >
              {{ staff.qualification }}
            </span>
            <span v-else class="hidden text-xs text-gray-400 sm:inline">Not set</span>

            <svg
              class="chevron h-4 w-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </li>
      </ul>

      <!-- Empty: no staff at all -->
      <div v-else-if="staffList.length === 0" class="flex flex-col items-center px-6 py-16 text-center">
        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-50)] text-[var(--brand)]">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M10 11a4 4 0 100-8 4 4 0 000 8zM21 20v-1a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
          </svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">No staff registered yet</h2>
        <p class="mt-1 max-w-xs text-sm text-gray-500">Add your first teacher or administrator to get started.</p>
        <NuxtLink
          to="/admin/register"
          class="press mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
        >
          Add staff
        </NuxtLink>
      </div>

      <!-- Empty: search/filter hides everything -->
      <div v-else class="flex flex-col items-center px-6 py-14 text-center">
        <h2 class="text-base font-semibold text-gray-900">No matching staff</h2>
        <p class="mt-1 text-sm text-gray-500">Try a different search term or clear your filters.</p>
        <button type="button" class="press mt-4 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-[var(--brand)] underline" @click="clearFilters">
          Clear filters
        </button>
      </div>
    </section>

    <!-- Edit Staff Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEditModal" class="modal-root" @mousedown.self="attemptCloseEdit">
          <div
            class="modal-panel modal-panel-lg flex max-h-[90vh] flex-col"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-staff-title"
          >
            <!-- Modal Header -->
            <div class="flex shrink-0 items-center justify-between bg-[var(--brand)] px-5 py-3.5 sm:px-6">
              <div>
                <h2 id="edit-staff-title" class="text-base font-semibold text-white">Edit staff profile</h2>
                <p class="text-xs text-white/75">Update system access and bio-data</p>
              </div>
              <button
                type="button"
                class="press -mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Close"
                @click="attemptCloseEdit"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <!-- Modal Body -->
            <div class="overflow-y-auto p-5 sm:p-6">
              <form id="edit-staff-form" class="space-y-6" @submit.prevent="updateStaff">
                <div class="flex flex-col gap-6 sm:flex-row">
                  <!-- Avatar Column -->
                  <div class="flex shrink-0 flex-col items-center text-center sm:w-36">
                    <div class="h-24 w-24 overflow-hidden rounded-full bg-[var(--brand-50)] shadow-md ring-4 ring-white">
                      <img v-if="editingStaff.photo_url" :src="editingStaff.photo_url" :alt="editingStaff.full_name" class="h-full w-full object-cover" />
                      <div v-else class="flex h-full w-full items-center justify-center text-2xl font-bold uppercase text-[var(--brand)]">
                        {{ initials(editingStaff.full_name) }}
                      </div>
                    </div>
                    <p class="mt-3 rounded-lg bg-gray-100 px-2.5 py-1.5 text-[11px] leading-snug text-gray-600">
                      Photo locked.<br />Re-register to update.
                    </p>
                  </div>

                  <!-- Fields Column -->
                  <div class="min-w-0 flex-1 space-y-4">
                    <div>
                      <label for="s-name" class="label">Full name</label>
                      <input id="s-name" ref="nameInput" v-model="editingStaff.full_name" required autocomplete="off" class="field h-11 w-full px-3" />
                    </div>

                    <div>
                      <label for="s-email" class="label">Email (login ID)</label>
                      <input id="s-email" v-model="editingStaff.email" type="email" required autocomplete="off" class="field h-11 w-full px-3" />
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label for="s-phone" class="label">Phone</label>
                        <input id="s-phone" v-model="editingStaff.phone" type="tel" autocomplete="off" class="field h-11 w-full px-3" />
                      </div>
                      <div>
                        <label for="s-qual" class="label">Qualification</label>
                        <select id="s-qual" v-model="editingStaff.qualification" class="field h-11 w-full px-3">
                          <option value="">Select…</option>
                          <option v-for="q in qualifications" :key="q" :value="q">{{ q }}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Guarantor Section -->
                <fieldset class="space-y-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                  <legend class="label !mb-0 px-1 text-[var(--brand)]">Guarantor details</legend>
                  <div>
                    <label for="g-name" class="label">Full name</label>
                    <input id="g-name" v-model="editingStaff.guarantor_name" autocomplete="off" class="field h-11 w-full px-3" />
                  </div>
                  <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label for="g-phone" class="label">Phone</label>
                      <input id="g-phone" v-model="editingStaff.guarantor_phone" type="tel" autocomplete="off" class="field h-11 w-full px-3" />
                    </div>
                    <div>
                      <label for="g-rel" class="label">Relationship</label>
                      <input id="g-rel" v-model="editingStaff.guarantor_rel" autocomplete="off" class="field h-11 w-full px-3" />
                    </div>
                  </div>
                </fieldset>
              </form>
            </div>

            <!-- Modal Footer -->
            <div class="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                class="press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                @click="showDeleteConfirm = true"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.trash" />
                </svg>
                Delete account
              </button>

              <div class="flex gap-2">
                <button
                  type="button"
                  class="press min-h-[44px] flex-1 rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-200/70 sm:flex-none"
                  @click="attemptCloseEdit"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="edit-staff-form"
                  :disabled="!isDirty || isSubmitting"
                  class="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                >
                  <svg v-if="isSubmitting" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" />
                    <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                  </svg>
                  {{ isSubmitting ? 'Saving…' : 'Save changes' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Delete Confirmation Dialog -->
      <Transition name="modal">
        <div v-if="showDeleteConfirm" class="modal-root z-[60]" @mousedown.self="showDeleteConfirm = false">
          <div class="modal-panel max-w-sm" role="alertdialog" aria-modal="true" aria-labelledby="del-staff-title" aria-describedby="del-staff-desc">
            <div class="p-5 sm:p-6">
              <div class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-700">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.trash" />
                </svg>
              </div>
              <h2 id="del-staff-title" class="text-lg font-semibold text-gray-900">
                Delete {{ editingStaff.full_name }}?
              </h2>
              <p id="del-staff-desc" class="mt-2 text-sm text-gray-600">
                This permanently removes their staff profile and login access. This action cannot be undone.
              </p>
              <div class="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  @click="showDeleteConfirm = false"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  :disabled="isSubmitting"
                  class="press min-h-[44px] rounded-xl bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                  @click="confirmDelete"
                >
                  {{ isSubmitting ? 'Deleting…' : 'Delete account' }}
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

const qualifications = ['NCE', 'B.Ed', 'B.Sc', 'M.Sc', 'PhD', 'SSCE']

const icons = {
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  trash: 'M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0'
}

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

// --- State ---
const searchQuery = ref('')
const roleFilter = ref('all')
const showEditModal = ref(false)
const showDeleteConfirm = ref(false)
const isSubmitting = ref(false)
const editingStaff = ref({})
const originalSnapshot = ref('')
const nameInput = ref(null)

// --- Data ---
const { data: staffList, pending, error, refresh } = await useFetch('/api/admin/teachers', {
  transform: (res) => Array.isArray(res) ? res : []
})

const roleOptions = computed(() => {
  const uniqueRoles = [...new Set(staffList.value.map((s) => s.role).filter(Boolean))]
  return [
    { label: 'All', value: 'all' },
    ...uniqueRoles.map((r) => ({ label: r.charAt(0).toUpperCase() + r.slice(1), value: r }))
  ]
})

const filteredStaff = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return staffList.value.filter((s) => {
    if (roleFilter.value !== 'all' && s.role !== roleFilter.value) return false
    if (!q) return true
    return [s.full_name, s.email, s.phone, s.qualification]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q)
  })
})

const isDirty = computed(() =>
  showEditModal.value && JSON.stringify(editingStaff.value) !== originalSnapshot.value
)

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
  roleFilter.value = 'all'
}

// --- Actions ---
const openEdit = (staff) => {
  editingStaff.value = JSON.parse(JSON.stringify(staff))
  originalSnapshot.value = JSON.stringify(editingStaff.value)
  showEditModal.value = true
}

const attemptCloseEdit = () => {
  if (isDirty.value && !confirm('Discard your unsaved changes?')) return
  showEditModal.value = false
  showDeleteConfirm.value = false
}

const updateStaff = async () => {
  if (!isDirty.value) return
  isSubmitting.value = true
  try {
    await $fetch('/api/admin/staff-manage', {
      method: 'POST',
      body: { action: 'update', ...editingStaff.value }
    })
    showToast('Staff profile updated', 'success')
    showEditModal.value = false
    await refresh()
  } catch (e) {
    showToast(e.data?.message || 'Update failed', 'error')
  } finally {
    isSubmitting.value = false
  }
}

const confirmDelete = async () => {
  isSubmitting.value = true
  try {
    await $fetch('/api/admin/staff-manage', {
      method: 'POST',
      body: { action: 'delete', id: editingStaff.value.id }
    })
    showDeleteConfirm.value = false
    showEditModal.value = false
    showToast('Staff member deleted', 'success')
    await refresh()
  } catch (e) {
    showToast(e.data?.message || 'Failed to delete staff', 'error')
  } finally {
    isSubmitting.value = false
  }
}

// --- Modal Accessibility ---
const anyModalOpen = computed(() => showEditModal.value || showDeleteConfirm.value)

watch(showEditModal, async (open) => {
  if (open) {
    await nextTick()
    nameInput.value?.focus()
  }
})

watch(anyModalOpen, (open) => {
  if (typeof document !== 'undefined') document.body.style.overflow = open ? 'hidden' : ''
})

const onKeydown = (e) => {
  if (e.key !== 'Escape') return
  if (showDeleteConfirm.value) showDeleteConfirm.value = false
  else if (showEditModal.value) attemptCloseEdit()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
  clearTimeout(toastTimer)
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.staff-page {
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

/* ---------- Inputs & Segmented Control ---------- */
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

/* ---------- Rows ---------- */
.staff-row { transition: background-color 150ms ease-out; }
.staff-row:hover { background: var(--brand-50); }
.staff-row:active { background: var(--brand-100); }

.chevron { transition: transform 200ms var(--ease-out), color 150ms ease-out; }
.staff-row:hover .chevron { transform: translateX(3px); color: var(--brand); }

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

/* ---------- Modals ---------- */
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
.modal-panel-lg { max-width: 40rem; }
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
  .press:active:not(:disabled) { transform: none; }
  .chevron, .staff-row:hover .chevron { transform: none; transition: none; }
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
  .card { border-color: #6b7280; }
}
</style>