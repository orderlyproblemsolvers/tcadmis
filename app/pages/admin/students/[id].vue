<template>
  <div class="profile-page relative min-h-screen bg-gray-50 p-4 pb-36 font-sans md:p-8 md:pb-36">
    <!-- Toast -->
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

    <div class="mx-auto max-w-6xl">
      <!-- Header -->
      <header class="mb-6 md:mb-8">
        <nav aria-label="Breadcrumb" class="mb-3 flex items-center gap-1 text-sm text-gray-500">
          <NuxtLink to="/admin/dashboard" class="press -ml-2 inline-flex min-h-[44px] items-center rounded-lg px-2 font-medium transition-colors hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]">Dashboard</NuxtLink>
          <span class="text-gray-300" aria-hidden="true">/</span>
          <span class="font-semibold text-gray-900" aria-current="page">Profile</span>
        </nav>

        <div class="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
          <h1 class="display text-3xl font-semibold text-[var(--brand)] md:text-4xl">Student profile</h1>

          <div v-if="student">
            <button
              v-if="!isEditing"
              type="button"
              class="press inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
              @click="startEditing"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.pencil" /></svg>
              Edit details
            </button>
            <span v-else class="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-600" aria-hidden="true"></span>
              Editing
            </span>
          </div>
        </div>
      </header>

      <!-- Loading skeleton -->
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
          <div class="skeleton h-56 w-full"></div>
        </div>
      </div>

      <!-- Error / not found -->
      <div v-else-if="!student" class="card mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.warn" /></svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900">{{ error ? 'We couldn’t load this profile' : 'Student not found' }}</h2>
        <p class="mt-1 text-sm text-gray-500">{{ error ? 'Check your connection and try again.' : 'This student may have been moved or deleted.' }}</p>
        <div class="mt-5 flex gap-2">
          <button v-if="error" type="button" class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]" @click="refresh()">Retry</button>
          <NuxtLink to="/admin/dashboard" class="press inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-50)]">Back to dashboard</NuxtLink>
        </div>
      </div>

      <!-- Content -->
      <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <!-- LEFT: profile card -->
        <div class="lg:col-span-1">
          <section class="card overflow-hidden" aria-label="Student details">
            <div class="relative h-24 bg-[var(--brand)]">
              <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,_white_1px,_transparent_1px)] bg-[length:10px_10px] opacity-10"></div>
            </div>

            <div class="px-5 pb-6 sm:px-6">
              <!-- Avatar -->
              <div class="relative -mt-12 mb-3 flex justify-center">
                <div class="relative h-24 w-24">
                  <img
                    v-if="photoSrc"
                    :src="photoSrc"
                    :alt="`Photo of ${student.first_name} ${student.last_name}`"
                    class="h-24 w-24 rounded-full bg-white object-cover shadow-lg ring-4 ring-white"
                  />
                  <div v-else class="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--brand-50)] text-3xl font-bold uppercase text-[var(--brand)] shadow-lg ring-4 ring-white" aria-hidden="true">
                    {{ student.first_name?.charAt(0) }}{{ student.last_name?.charAt(0) }}
                  </div>

                  <div v-if="uploading" class="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white" role="status" aria-label="Uploading photo">
                    <svg class="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.3" /><path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
                  </div>

                  <!-- Always-visible on touch: no hover required -->
                  <button
                    v-if="isEditing && !uploading"
                    type="button"
                    class="press absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-md ring-2 ring-white hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--brand-100)]"
                    aria-label="Change photo"
                    @click="fileInput?.click()"
                  >
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.camera" /></svg>
                  </button>
                  <input ref="fileInput" type="file" accept="image/*" class="sr-only" tabindex="-1" @change="handleFileUpload" />
                </div>
              </div>

              <Transition name="swap" mode="out-in">
                <!-- VIEW MODE -->
                <div v-if="!isEditing" key="view">
                  <div class="text-center">
                    <h2 class="text-xl font-semibold text-gray-900">{{ student.last_name }}, {{ student.first_name }}</h2>
                    <div class="mt-2 flex flex-wrap items-center justify-center gap-2">
                      <span class="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-xs text-gray-600">{{ student.admission_number }}</span>
                      <span v-if="student.special_needs" class="rounded-full bg-purple-700 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">Special needs</span>
                    </div>
                  </div>

                  <dl class="mt-6 divide-y divide-gray-200 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm">
                    <div class="flex items-center justify-between py-3">
                      <dt class="label !mb-0">Class</dt>
                      <dd class="font-semibold text-[var(--brand)]">{{ student.class_level }}</dd>
                    </div>
                    <div class="flex items-center justify-between py-3">
                      <dt class="label !mb-0">Date of birth</dt>
                      <dd class="text-right font-medium text-gray-900">
                        <template v-if="student.dob">{{ formatDate(student.dob) }}<span v-if="age !== null" class="block text-xs font-normal text-gray-500">{{ age }} years old</span></template>
                        <template v-else>Not recorded</template>
                      </dd>
                    </div>
                    <div class="flex items-center justify-between py-3">
                      <dt class="label !mb-0">Gender</dt>
                      <dd class="font-medium capitalize text-gray-900">{{ student.gender }}</dd>
                    </div>
                    <div class="flex items-center justify-between gap-2 py-2">
                      <dt class="label !mb-0">Access PIN</dt>
                      <dd class="flex items-center gap-1">
                        <span class="font-mono text-base font-bold tracking-[0.2em] text-indigo-700" :aria-label="showPin && student.access_code ? `PIN ${student.access_code.split('').join(' ')}` : 'PIN hidden'">{{ pinDisplay }}</span>
                        <button v-if="student.access_code" type="button" class="icon-btn" :aria-label="showPin ? 'Hide PIN' : 'Show PIN'" :aria-pressed="showPin" @click="showPin = !showPin">
                          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="showPin ? icons.eyeOff : icons.eye" /></svg>
                        </button>
                        <button v-if="student.access_code" type="button" class="icon-btn" aria-label="Copy PIN" @click="copyPin">
                          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.copy" /></svg>
                        </button>
                      </dd>
                    </div>
                  </dl>

                  <div class="mt-6">
                    <h3 class="label">Guardian</h3>
                    <div v-if="student.parent1_name" class="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                      <div class="min-w-0">
                        <p class="truncate text-sm font-semibold text-[var(--brand)]">{{ student.parent1_name }}</p>
                        <p class="truncate text-xs text-gray-500">{{ [student.parent1_rel, student.parent1_phone].filter(Boolean).join(' · ') }}</p>
                      </div>
                      <a v-if="student.parent1_phone" :href="`tel:${student.parent1_phone}`" class="icon-btn !h-11 !w-11 shrink-0 bg-[var(--brand-50)] text-[var(--brand)]" :aria-label="`Call ${student.parent1_name}`">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.phone" /></svg>
                      </a>
                    </div>
                    <p v-else class="rounded-xl border border-dashed border-gray-300 p-3 text-sm text-gray-500">No guardian listed. Use Edit details to add one.</p>
                  </div>

                  <div v-if="student.allergies" class="mt-4 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-red-900" role="note">
                    <svg class="mt-0.5 h-5 w-5 shrink-0 text-red-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.warn" /></svg>
                    <div>
                      <p class="text-[11px] font-bold uppercase tracking-wider text-red-800">Medical alert</p>
                      <p class="mt-0.5 text-sm font-medium">{{ student.allergies }}</p>
                    </div>
                  </div>
                </div>

                <!-- EDIT MODE -->
                <form v-else id="edit-form" key="edit" class="space-y-4" @submit.prevent="saveChanges">
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label for="e-first" class="label">First name</label>
                      <input id="e-first" v-model="editForm.first_name" required autocomplete="off" class="field h-11 w-full px-3" />
                    </div>
                    <div>
                      <label for="e-last" class="label">Last name</label>
                      <input id="e-last" v-model="editForm.last_name" required autocomplete="off" class="field h-11 w-full px-3" />
                    </div>
                  </div>

                  <div>
                    <label for="e-adm" class="label">Admission number</label>
                    <input id="e-adm" v-model="editForm.admission_number" required autocomplete="off" class="field h-11 w-full px-3 font-mono" />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label for="e-class" class="label">Class</label>
                      <select id="e-class" v-model="editForm.class_level" class="field h-11 w-full px-2">
                        <option v-for="c in allClasses" :key="c" :value="c">{{ c }}</option>
                      </select>
                    </div>
                    <div>
                      <label for="e-gender" class="label">Gender</label>
                      <select id="e-gender" v-model="editForm.gender" class="field h-11 w-full px-2">
                        <option>Male</option>
                        <option>Female</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label for="e-dob" class="label">Date of birth</label>
                    <input id="e-dob" v-model="editForm.dob" type="date" class="field h-11 w-full px-3" />
                  </div>

                  <div>
                    <label for="e-pin" class="label">Access PIN</label>
                    <div class="flex gap-2">
                      <input id="e-pin" v-model="editForm.access_code" inputmode="numeric" autocomplete="off" class="field h-11 min-w-0 flex-1 px-3 text-center font-mono tracking-[0.2em]" />
                      <button type="button" class="press min-h-[44px] rounded-xl bg-indigo-100 px-4 text-sm font-semibold text-indigo-800 hover:bg-indigo-200" @click="generatePin">Generate</button>
                    </div>
                  </div>

                  <fieldset class="space-y-3 rounded-xl border border-gray-200 p-3">
                    <legend class="label !mb-0 px-1">Guardian</legend>
                    <div>
                      <label for="e-g-name" class="sr-only">Guardian name</label>
                      <input id="e-g-name" v-model="editForm.parent1_name" placeholder="Guardian name" autocomplete="off" class="field h-11 w-full px-3" />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                      <div>
                        <label for="e-g-rel" class="sr-only">Relationship</label>
                        <input id="e-g-rel" v-model="editForm.parent1_rel" placeholder="Relationship" autocomplete="off" class="field h-11 w-full px-3" />
                      </div>
                      <div>
                        <label for="e-g-phone" class="sr-only">Guardian phone</label>
                        <input id="e-g-phone" v-model="editForm.parent1_phone" type="tel" placeholder="Phone" autocomplete="off" class="field h-11 w-full px-3" />
                      </div>
                    </div>
                  </fieldset>

                  <div>
                    <label for="e-med" class="label">Medical notes / allergies</label>
                    <textarea id="e-med" v-model="editForm.allergies" rows="3" class="field w-full px-3 py-2"></textarea>
                  </div>

                  <label class="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-3">
                    <input v-model="editForm.special_needs" type="checkbox" class="check" />
                    <span class="text-sm font-medium text-gray-800">Student has special needs</span>
                  </label>
                </form>
              </Transition>
            </div>
          </section>
        </div>

        <!-- RIGHT -->
        <div class="space-y-6 lg:col-span-2">
          <section class="flex items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
            <div class="flex items-center gap-4">
              <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-700 shadow-sm">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.chart" /></svg>
              </div>
              <div>
                <h2 class="font-semibold text-[var(--brand)]">Curriculum progress</h2>
                <p class="text-sm text-gray-600">View ACE PACE scores.</p>
              </div>
            </div>
            <NuxtLink :to="`/admin/paces/${student.id}`" class="press inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-indigo-100 bg-white px-4 text-sm font-semibold text-[var(--brand)] shadow-sm hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]">Open PACEs</NuxtLink>
          </section>

          <section class="card p-5 sm:p-6" aria-labelledby="history-title">
            <div class="mb-4 flex items-baseline justify-between">
              <h2 id="history-title" class="text-lg font-semibold text-gray-900">Academic history</h2>
              <p v-if="history.length" class="text-xs tabular-nums text-gray-500">{{ history.length }} {{ history.length === 1 ? 'report' : 'reports' }}</p>
            </div>

            <ul v-if="history.length" class="space-y-3">
              <li v-for="rec in history" :key="`${rec.session}-${rec.term}`">
                <NuxtLink
                  :to="`/report/${student.id}?session=${rec.session}&term=${rec.term}`"
                  target="_blank"
                  rel="noopener"
                  class="history-row group"
                >
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-gray-900">{{ rec.term }} <span class="font-normal text-gray-500">· {{ rec.session }}</span></p>
                    <p class="text-xs text-gray-500">{{ rec.class_level }}</p>
                  </div>
                  <span class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700">
                    View report
                    <svg class="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.external" /></svg>
                    <span class="sr-only">(opens in a new tab)</span>
                  </span>
                </NuxtLink>
              </li>
            </ul>
            <div v-else class="flex flex-col items-center rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
              <p class="font-semibold text-gray-900">No report cards yet</p>
              <p class="mt-1 max-w-xs text-sm text-gray-500">Reports appear here once a term’s results have been published for this student.</p>
            </div>
          </section>

          <section v-if="!isEditing" class="card p-5 sm:p-6" aria-labelledby="manage-title">
            <h2 id="manage-title" class="mb-4 text-lg font-semibold text-gray-900">Manage student</h2>

            <label for="move-class" class="label">Move to another class</label>
            <div class="flex gap-2">
              <select id="move-class" v-model="targetClass" class="field h-11 min-w-0 flex-1 px-3">
                <option value="">Select class…</option>
                <option v-for="c in moveTargets" :key="c" :value="c">{{ c }}</option>
              </select>
              <button type="button" :disabled="!targetClass" class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:cursor-not-allowed disabled:opacity-50" @click="openDialog(showMove)">Move</button>
            </div>

            <div class="mt-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 class="text-sm font-semibold text-red-900">Delete student</h3>
                <p class="text-sm text-red-800/90">Removes this profile and its records. This can’t be undone.</p>
              </div>
              <button type="button" class="press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600" @click="openDialog(showDelete)">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.trash" /></svg>
                Delete
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>

    <!-- Edit dock -->
    <Transition name="dock">
      <div v-if="isEditing" class="dock-wrap">
        <div class="dock" role="region" aria-label="Save changes">
          <p class="text-sm font-medium" aria-live="polite">{{ dirty ? 'Unsaved changes' : 'No changes yet' }}</p>
          <div class="flex w-full gap-2 sm:w-auto">
            <button type="button" class="press min-h-[44px] flex-1 rounded-xl bg-white/15 px-5 text-sm font-semibold text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex-none" @click="cancelEditing">Cancel</button>
            <button type="submit" form="edit-form" :disabled="!dirty || isSubmitting || uploading" class="press min-h-[44px] flex-1 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-emerald-950 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">
              {{ isSubmitting ? 'Saving…' : 'Save changes' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Dialogs -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showMove" class="modal-root" @mousedown.self="closeDialogs">
          <div class="modal-panel max-w-sm" role="alertdialog" aria-modal="true" aria-labelledby="move-title" aria-describedby="move-desc">
            <div class="p-5 sm:p-6">
              <h2 id="move-title" class="text-lg font-semibold text-gray-900">Move to {{ targetClass }}?</h2>
              <p id="move-desc" class="mt-2 text-sm text-gray-600">{{ student?.first_name }} {{ student?.last_name }} will move from <strong class="font-semibold">{{ student?.class_level }}</strong> to <strong class="font-semibold">{{ targetClass }}</strong>. You can move them again at any time.</p>
              <div class="mt-6 flex justify-end gap-2">
                <button type="button" class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100" @click="closeDialogs">Cancel</button>
                <button type="button" data-autofocus :disabled="isMoving" class="press min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50" @click="confirmMove">{{ isMoving ? 'Moving…' : 'Move student' }}</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <Transition name="modal">
        <div v-if="showDelete" class="modal-root" @mousedown.self="closeDialogs">
          <div class="modal-panel max-w-sm" role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-desc">
            <form class="p-5 sm:p-6" @submit.prevent="confirmDelete">
              <div class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-700">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.trash" /></svg>
              </div>
              <h2 id="del-title" class="text-lg font-semibold text-gray-900">Delete {{ student?.first_name }} permanently?</h2>
              <p id="del-desc" class="mt-2 text-sm text-gray-600">This removes the profile and its records for good. To confirm, type the admission number <strong class="font-mono font-semibold text-gray-900">{{ student?.admission_number }}</strong>.</p>
              <label for="del-confirm" class="sr-only">Admission number</label>
              <input id="del-confirm" v-model="deleteConfirmText" data-autofocus autocomplete="off" class="field mt-4 h-11 w-full px-3 font-mono" :placeholder="student?.admission_number" />
              <div class="mt-6 flex justify-end gap-2">
                <button type="button" class="press min-h-[44px] rounded-xl px-4 text-sm font-medium text-gray-700 hover:bg-gray-100" @click="closeDialogs">Cancel</button>
                <button type="submit" :disabled="!canDelete || isDeleting" class="press min-h-[44px] rounded-xl bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">{{ isDeleting ? 'Deleting…' : 'Delete student' }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const route = useRoute()
const router = useRouter()
const studentId = route.params.id as string

// --- Toast ---
const toastMessage = ref('')
const toastType = ref<'success' | 'error'>('success')
let toastTimer: ReturnType<typeof setTimeout> | undefined
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  clearTimeout(toastTimer)
  toastMessage.value = msg
  toastType.value = type
  toastTimer = setTimeout(() => (toastMessage.value = ''), 3500)
}

// --- Config ---
const config = useRuntimeConfig()
const CLOUD_NAME = config.public.cloudinaryCloudName
const UPLOAD_PRESET = config.public.cloudinaryUploadPreset
const allClasses = ['Playgroup', 'Nursery 1', 'Nursery 2', 'Reading Readiness', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Graduated']

// Icons (heroicons outline paths, one stroke style throughout)
const icons = {
  check: 'M5 13l4 4L19 7',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  pencil: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z',
  camera: 'M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316zM16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z',
  eye: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  eyeOff: 'M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18',
  copy: 'M11 9h7a2 2 0 012 2v7a2 2 0 01-2 2h-7a2 2 0 01-2-2v-7a2 2 0 012-2zM5 15V6a2 2 0 012-2h9',
  phone: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
  external: 'M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25',
  trash: 'M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0'
}

// --- Data ---
const { data, pending, refresh, error } = await useFetch('/api/admin/student-details', { params: { id: studentId } })
const student = computed<any>(() => data.value?.student)
const history = computed<any[]>(() => data.value?.history || [])

// --- State ---
const isEditing = ref(false)
const isSubmitting = ref(false)
const isMoving = ref(false)
const isDeleting = ref(false)
const uploading = ref(false)
const targetClass = ref('')
const editForm = ref<any>({})
const originalSnapshot = ref('')
const showPin = ref(false)
const showMove = ref(false)
const showDelete = ref(false)
const deleteConfirmText = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const moveTargets = computed(() => allClasses.filter(c => c !== student.value?.class_level))
const photoSrc = computed(() => (isEditing.value ? editForm.value.photo_url : student.value?.photo_url) || '')
const dirty = computed(() => isEditing.value && JSON.stringify(editForm.value) !== originalSnapshot.value)
const canDelete = computed(() => deleteConfirmText.value.trim() === String(student.value?.admission_number ?? '').trim() && !!student.value?.admission_number)
const pinDisplay = computed(() => {
  const code = student.value?.access_code
  if (!code) return '----'
  return showPin.value ? code : '••••••'
})

const formatDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const age = computed<number | null>(() => {
  if (!student.value?.dob) return null
  const dob = new Date(student.value.dob)
  if (Number.isNaN(dob.getTime())) return null
  const now = new Date()
  let a = now.getFullYear() - dob.getFullYear()
  if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) a--
  return a
})

// --- Edit logic ---
const startEditing = () => {
  editForm.value = JSON.parse(JSON.stringify(student.value))
  if (editForm.value.dob) {
    editForm.value.dob = new Date(editForm.value.dob).toISOString().split('T')[0]
  }
  originalSnapshot.value = JSON.stringify(editForm.value)
  isEditing.value = true
}

const cancelEditing = () => {
  if (dirty.value && !confirm('Discard your changes?')) return
  isEditing.value = false
  editForm.value = {}
}

const generatePin = () => {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 900000
  editForm.value.access_code = String(100000 + n)
}

const copyPin = async () => {
  try {
    await navigator.clipboard.writeText(student.value.access_code)
    showToast('PIN copied', 'success')
  } catch {
    showToast('Couldn’t copy the PIN', 'error')
  }
}

const handleFileUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return

  const file = input.files[0]
  input.value = '' // allow re-selecting the same file
  if (file.size > 2 * 1024 * 1024) return showToast('File too large (max 2MB)', 'error')

  uploading.value = true
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', UPLOAD_PRESET as string)

  try {
    const res: any = await $fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: formData })
    editForm.value.photo_url = res.secure_url
    showToast('Photo uploaded', 'success')
  } catch {
    showToast('Upload failed', 'error')
  } finally {
    uploading.value = false
  }
}

const saveChanges = async () => {
  if (!dirty.value) return
  isSubmitting.value = true
  try {
    await $fetch('/api/admin/student-manage', {
      method: 'POST',
      body: { ...editForm.value, id: studentId, action: 'update' }
    })
    showToast('Profile updated', 'success')
    await refresh()
    isEditing.value = false
    editForm.value = {}
  } catch (err: any) {
    showToast(err.data?.message || 'Update failed', 'error')
  } finally {
    isSubmitting.value = false
  }
}

// --- Move / Delete (in-page confirmation) ---
let lastFocus: HTMLElement | null = null
const openDialog = (flag: Ref<boolean>) => {
  lastFocus = document.activeElement as HTMLElement
  deleteConfirmText.value = ''
  flag.value = true
}
const closeDialogs = () => {
  showMove.value = false
  showDelete.value = false
}

const anyDialog = computed(() => showMove.value || showDelete.value)
watch(anyDialog, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  await nextTick()
  if (open) (document.querySelector('[data-autofocus]') as HTMLElement | null)?.focus()
  else lastFocus?.focus()
})

const confirmMove = async () => {
  if (!targetClass.value) return
  isMoving.value = true
  try {
    await $fetch('/api/admin/student-manage', { method: 'POST', body: { id: studentId, new_class: targetClass.value, action: 'move' } })
    showToast('Student moved', 'success')
    closeDialogs()
    await refresh()
    targetClass.value = ''
  } catch {
    showToast('Move failed', 'error')
  } finally {
    isMoving.value = false
  }
}

const confirmDelete = async () => {
  if (!canDelete.value) return
  isDeleting.value = true
  try {
    await $fetch('/api/admin/student-manage', { method: 'POST', body: { id: studentId, action: 'delete' } })
    closeDialogs()
    router.push('/admin/dashboard')
  } catch {
    showToast('Delete failed', 'error')
    isDeleting.value = false
  }
}

// --- Guards & keyboard ---
const onKeydown = (e: KeyboardEvent) => { if (e.key === 'Escape' && anyDialog.value) closeDialogs() }
const onBeforeUnload = (e: BeforeUnloadEvent) => { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }

onBeforeRouteLeave(() => {
  if (dirty.value && !confirm('You have unsaved changes. Leave without saving?')) return false
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
  document.body.style.overflow = ''
  clearTimeout(toastTimer)
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.profile-page {
  --brand: #09033b;
  --brand-hover: #170e63;
  --brand-50: #f2f1fa;
  --brand-100: #e4e2f5;
  --ease-out: cubic-bezier(0.32, 0.72, 0, 1);
}
.display { line-height: 1.05; letter-spacing: -0.02em; font-optical-sizing: auto; }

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

.icon-btn {
  display: inline-flex;
  height: 2.75rem;
  width: 2.75rem;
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

/* ---------- Form ---------- */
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
.field:focus { outline: none; border-color: var(--brand); box-shadow: 0 0 0 3px rgb(9 3 59 / 0.15); }
.check { width: 1.125rem; height: 1.125rem; cursor: pointer; border-radius: 0.3rem; accent-color: var(--brand); }
.check:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

/* ---------- History row ---------- */
.history-row {
  display: flex;
  min-height: 3.5rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-radius: 0.85rem;
  border: 1px solid #e5e7eb;
  padding: 0.75rem 1rem;
  transition: background-color 150ms ease-out, border-color 150ms ease-out, transform 100ms ease-out;
}
.history-row:hover { background: var(--brand-50); border-color: var(--brand-100); }
.history-row:active { transform: scale(0.99); }
.history-row:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

/* ---------- Skeleton shimmer ---------- */
.skeleton {
  border-radius: 0.75rem;
  background: linear-gradient(100deg, #eceef2 30%, #f7f8fa 50%, #eceef2 70%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}
@keyframes shimmer { from { background-position: 120% 0; } to { background-position: -80% 0; } }

/* ---------- View/edit crossfade ---------- */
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
  max-width: 40rem;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: 1.25rem;
  border-top: 1px solid rgb(255 255 255 / 0.25);
  background: rgb(9 3 59 / 0.88);
  padding: 0.75rem 0.875rem 0.75rem 1.125rem;
  color: #fff;
  box-shadow: 0 12px 40px rgb(9 3 59 / 0.35), 0 2px 6px rgb(0 0 0 / 0.2);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
}
@media (min-width: 640px) { .dock { flex-direction: row; align-items: center; } }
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
  .press:active:not(:disabled), .icon-btn:active, .history-row:active { transform: none; }
  .swap-enter-active, .swap-leave-active,
  .toast-enter-active, .toast-leave-active,
  .dock-enter-active, .dock-leave-active,
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active .modal-panel, .modal-leave-active .modal-panel { transition: opacity 150ms ease; }
  .swap-enter-from, .toast-enter-from, .toast-leave-to,
  .dock-enter-from, .dock-leave-to,
  .modal-enter-from .modal-panel, .modal-leave-to .modal-panel { transform: none; filter: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .dock { background: #09033b; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .modal-root { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .card, .history-row { border-color: #6b7280; }
}
</style>