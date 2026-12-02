<template>
  <div class="insights-page mx-auto min-h-screen w-full max-w-7xl p-4 pb-24 font-sans sm:p-8">
    <!-- Header -->
    <header class="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">Analytics</p>
        <h1 class="display mt-1 text-3xl font-semibold text-[var(--brand)] sm:text-4xl">School insights</h1>
        <p class="mt-1 text-sm text-gray-500 sm:text-base">Real-time performance metrics and demographics.</p>
      </div>

      <!-- Filter Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <label for="ins-session" class="sr-only">Session</label>
        <select id="ins-session" v-model="selectedSession" class="field h-11 px-3 font-semibold" @change="refreshData">
          <option value="2026/2027">2026/2027</option>
          <option value="2025/2026">2025/2026</option>
          <option value="2024/2025">2024/2025</option>
        </select>

        <label for="ins-term" class="sr-only">Term</label>
        <select id="ins-term" v-model="selectedTerm" class="field h-11 px-3 font-semibold" @change="refreshData">
          <option value="1st Term">1st Term</option>
          <option value="2nd Term">2nd Term</option>
          <option value="3rd Term">3rd Term</option>
        </select>

        <label for="ins-class" class="sr-only">Class</label>
        <select id="ins-class" v-model="selectedClass" class="field h-11 px-3 font-semibold" @change="refreshData">
          <option value="All">All Classes</option>
          <option v-for="cls in schoolClasses" :key="cls" :value="cls">{{ cls }}</option>
        </select>

        <button
          type="button"
          class="press flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-[var(--brand)] shadow-xs hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          aria-label="Refresh insights"
          @click="refreshData"
        >
          <svg
            class="h-5 w-5"
            :class="pending && 'animate-spin'"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path :d="icons.refresh" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Load Error -->
    <div
      v-if="error"
      role="alert"
      class="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span>We couldn’t load school insights. Check your connection and try again.</span>
      <button type="button" class="press min-h-[44px] shrink-0 rounded-lg px-3 font-semibold underline" @click="refreshData">
        Retry
      </button>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="pending" class="space-y-6" aria-busy="true" aria-label="Loading school insights">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div v-for="n in 4" :key="n" class="card space-y-3 p-5">
          <div class="skeleton h-3.5 w-24"></div>
          <div class="skeleton h-9 w-16"></div>
        </div>
      </div>
      <div class="card space-y-3 p-6">
        <div class="skeleton h-5 w-48"></div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="skeleton h-20 w-full"></div>
          <div class="skeleton h-20 w-full"></div>
          <div class="skeleton h-20 w-full"></div>
        </div>
      </div>
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div class="card p-6"><div class="skeleton h-72 w-full"></div></div>
        <div class="card p-6 lg:col-span-2"><div class="skeleton h-72 w-full"></div></div>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="panel-in space-y-6 sm:space-y-8">
      <!-- KPI Strip -->
      <section aria-label="Key metrics" class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div class="card p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="stat-label">Total students</p>
              <p class="stat-value text-[var(--brand)]">{{ data?.stats?.total_students || 0 }}</p>
            </div>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-50)] text-[var(--brand)]">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.users" />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="stat-label">Active staff</p>
              <p class="stat-value text-[var(--brand)]">{{ data?.stats?.total_teachers || 0 }}</p>
            </div>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.academic" />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="stat-label text-red-700">Failing records</p>
              <p class="stat-value text-red-600">{{ data?.stats?.failing_records || 0 }}</p>
              <p class="mt-1 text-[11px] font-medium text-gray-500">Entries below 60%</p>
            </div>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.warn" />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="stat-label" :class="termDeltaColor.label">Term change</p>
              <p class="stat-value" :class="termDeltaColor.value">{{ termDeltaDisplay }}</p>
              <p class="mt-1 text-[11px] font-medium text-gray-500">vs {{ data?.termOverTerm?.prev_term || 'Previous term' }}</p>
            </div>
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="termDeltaColor.icon">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="termDeltaIconPath" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- Narrative Banner -->
      <section v-if="schoolNarrative" class="card overflow-hidden" aria-label="Term summary narrative">
        <div class="flex items-center gap-2 bg-[var(--brand)] px-5 py-3 text-white">
          <svg class="h-4 w-4 text-amber-300" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.bulb" />
          </svg>
          <span class="text-xs font-semibold uppercase tracking-wider">School story · {{ selectedTerm }}</span>
        </div>
        <div class="grid grid-cols-1 divide-y divide-gray-100 bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
          <div class="p-5">
            <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-500">Context</p>
            <p class="text-sm leading-relaxed text-gray-700">{{ schoolNarrative.setup }}</p>
          </div>
          <div class="p-5" :class="schoolNarrative.isPositive ? 'bg-amber-50/40' : 'bg-red-50/40'">
            <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider" :class="schoolNarrative.isPositive ? 'text-amber-700' : 'text-red-700'">
              Key tension
            </p>
            <p class="text-sm font-medium leading-relaxed" :class="schoolNarrative.isPositive ? 'text-amber-950' : 'text-red-900'">
              {{ schoolNarrative.conflict }}
            </p>
          </div>
          <div class="bg-emerald-50/40 p-5">
            <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">Recommended action</p>
            <p class="text-sm font-medium leading-relaxed text-emerald-950">{{ schoolNarrative.resolution }}</p>
          </div>
        </div>
      </section>

      <!-- Grade Distribution & Subject Performance -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Grade Donut -->
        <section class="card p-5 sm:p-6">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--brand)]">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.pie" />
              </svg>
            </span>
            Grade distribution
          </h2>
          <p class="mt-1 mb-5 text-xs text-gray-500">{{ gradeNarrativeTitle }}</p>
          <div class="relative flex min-h-[300px] items-center justify-center">
            <ClientOnly>
              <apexchart
                v-if="data?.gradeDistribution?.length"
                type="donut"
                width="100%"
                :options="gradeChartOptions"
                :series="gradeChartSeries"
              />
              <div v-else class="py-12 text-sm text-gray-400">No grades recorded.</div>
              <template #fallback>
                <div class="skeleton mx-auto h-44 w-44 !rounded-full"></div>
              </template>
            </ClientOnly>
          </div>
        </section>

        <!-- Subject Performance -->
        <section class="card p-5 sm:p-6 lg:col-span-2">
          <div class="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--brand)]">
                <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="icons.grid" />
                  </svg>
                </span>
                Subject performance
              </h2>
              <p class="mt-1 text-xs text-gray-500">{{ subjectNarrativeTitle }}</p>
            </div>

            <div class="flex flex-col items-start gap-2 sm:items-end">
              <div class="segmented" role="group" aria-label="Chart view">
                <button
                  v-for="opt in chartViews"
                  :key="opt.value"
                  type="button"
                  :aria-pressed="subjectChartType === opt.value"
                  :class="['segmented-btn', subjectChartType === opt.value && 'is-active']"
                  @click="subjectChartType = opt.value"
                >
                  {{ opt.label }}
                </button>
              </div>

              <div v-if="subjectChartType !== 'stacked'" class="flex gap-3 text-[11px] font-semibold text-gray-500">
                <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-xs bg-[#10b981]"></span>≥ 75%</span>
                <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-xs bg-[#f59e0b]"></span>≥ 60%</span>
                <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-xs bg-[#ef4444]"></span>Fail</span>
              </div>
            </div>
          </div>

          <div class="min-h-[320px]">
            <ClientOnly>
              <apexchart
                v-if="subjectChartType === 'treemap' && data?.subjectPerformance?.length"
                type="treemap"
                height="320"
                :options="subjectTreemapOptions"
                :series="subjectTreemapSeries"
              />
              <apexchart
                v-else-if="subjectChartType === 'bar' && data?.subjectPerformance?.length"
                type="bar"
                height="320"
                :options="subjectBarOptions"
                :series="subjectBarSeries"
              />
              <apexchart
                v-else-if="subjectChartType === 'stacked' && data?.subjectPerformance?.length"
                type="bar"
                height="320"
                :options="subjectStackedOptions"
                :series="subjectStackedSeries"
              />
              <div v-else-if="!data?.subjectPerformance?.length" class="py-12 text-center text-sm text-gray-400">
                No subject data available.
              </div>
              <template #fallback>
                <div class="skeleton h-[320px] w-full"></div>
              </template>
            </ClientOnly>
          </div>
        </section>
      </div>

      <!-- Class Performance & Gender Distribution -->
      <div v-if="selectedClass === 'All'" class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section class="card p-5 sm:p-6 lg:col-span-2">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--brand)]">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.bar" />
              </svg>
            </span>
            Class performance
          </h2>
          <p class="mt-1 mb-5 text-xs text-gray-500">{{ classNarrativeTitle }}</p>
          <div class="min-h-[280px]">
            <ClientOnly>
              <apexchart
                v-if="data?.classPerformance?.length"
                type="bar"
                height="300"
                :options="classChartOptions"
                :series="classChartSeries"
              />
              <div v-else class="py-12 text-center text-sm text-gray-400">No academic data to display.</div>
              <template #fallback>
                <div class="skeleton h-[300px] w-full"></div>
              </template>
            </ClientOnly>
          </div>
        </section>

        <section class="card bg-gray-50/70 p-5 sm:p-6">
          <h2 class="mb-5 flex items-center gap-2 text-base font-semibold text-[var(--brand)]">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.users" />
            </svg>
            Gender distribution
          </h2>

          <div class="space-y-3">
            <div class="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
              <span class="text-xs font-bold uppercase tracking-wider text-blue-700">Boys</span>
              <span class="text-2xl font-bold tabular-nums text-[var(--brand)]">{{ getGenderCount('Male') }}</span>
            </div>
            <div class="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
              <span class="text-xs font-bold uppercase tracking-wider text-pink-700">Girls</span>
              <span class="text-2xl font-bold tabular-nums text-[var(--brand)]">{{ getGenderCount('Female') }}</span>
            </div>

            <div v-if="getGenderCount('Male') + getGenderCount('Female') > 0" class="pt-2">
              <div class="flex h-2.5 overflow-hidden rounded-full bg-gray-200">
                <div class="bg-blue-500 transition-[width] duration-500" :style="{ width: genderRatioPct + '%' }"></div>
                <div class="flex-1 bg-pink-500"></div>
              </div>
              <div class="mt-2 flex justify-between text-xs font-semibold tabular-nums text-gray-600">
                <span>{{ genderRatioPct }}% Male</span>
                <span>{{ 100 - genderRatioPct }}% Female</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Top Scholars & Needs Attention -->
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <!-- Top Scholars -->
        <section class="card overflow-hidden border-emerald-200/80">
          <div class="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/50 px-5 py-4">
            <h2 class="flex items-center gap-2 text-base font-semibold text-emerald-900">
              <svg class="h-5 w-5 text-emerald-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.trophy" />
              </svg>
              Top scholars
            </h2>
            <span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              Highest avg
            </span>
          </div>

          <ul v-if="data?.bestPerformers?.length" class="divide-y divide-gray-100">
            <li v-for="(s, index) in data.bestPerformers" :key="s.student_id || s.id || index">
              <button
                type="button"
                class="flex min-h-[52px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
                @click="openModal(s)"
              >
                <span class="flex min-w-0 items-center gap-2.5">
                  <span class="w-5 text-center font-mono text-xs font-bold text-gray-400">
                    {{ index + 1 }}.
                  </span>
                  <span class="truncate text-sm font-semibold text-gray-900">
                    {{ s.last_name }} {{ s.first_name }}
                  </span>
                </span>
                <span class="flex shrink-0 items-center gap-3">
                  <span v-if="selectedClass === 'All'" class="text-xs text-gray-500">{{ s.class_level }}</span>
                  <span class="w-12 text-right text-sm font-bold tabular-nums text-emerald-700">
                    {{ s.term_average }}%
                  </span>
                </span>
              </button>
            </li>
          </ul>
          <p v-else class="px-5 py-10 text-center text-sm text-gray-400">No data available yet.</p>
        </section>

        <!-- Needs Attention -->
        <section class="card overflow-hidden border-red-200/80">
          <div class="flex items-center justify-between border-b border-red-100 bg-red-50/50 px-5 py-4">
            <h2 class="flex items-center gap-2 text-base font-semibold text-red-900">
              <svg class="h-5 w-5 text-red-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.warn" />
              </svg>
              Needs attention
            </h2>
            <span class="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-800">
              Lowest avg
            </span>
          </div>

          <ul v-if="data?.atRisk?.length" class="divide-y divide-gray-100">
            <li v-for="(s, index) in data.atRisk" :key="s.student_id || s.id || index">
              <button
                type="button"
                class="flex min-h-[52px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-red-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
                @click="openModal(s)"
              >
                <span class="truncate text-sm font-medium text-gray-900">
                  {{ s.last_name }} {{ s.first_name }}
                </span>
                <span class="flex shrink-0 items-center gap-3">
                  <span v-if="selectedClass === 'All'" class="text-xs text-gray-500">{{ s.class_level }}</span>
                  <span class="w-12 text-right text-sm font-bold tabular-nums text-red-600">
                    {{ s.term_average }}%
                  </span>
                </span>
              </button>
            </li>
          </ul>
          <p v-else class="px-5 py-10 text-center text-sm text-gray-400">No students currently flagged as at-risk.</p>
        </section>
      </div>
    </div>

    <!-- Student Detail Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="selectedStudent" class="modal-root print:hidden" @mousedown.self="closeModal">
          <div
            class="modal-panel modal-panel-lg flex max-h-[88vh] flex-col"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-modal-title"
          >
            <div class="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-gray-50/80 px-5 py-4 sm:px-6">
              <div class="flex min-w-0 items-center gap-3">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-50)] text-sm font-bold uppercase text-[var(--brand)]">
                  {{ selectedStudent.first_name?.[0] || '' }}{{ selectedStudent.last_name?.[0] || '' }}
                </div>
                <div class="min-w-0">
                  <h2 id="student-modal-title" class="truncate text-lg font-semibold text-[var(--brand)]">
                    {{ selectedStudent.last_name }} {{ selectedStudent.first_name }}
                  </h2>
                  <p class="text-xs font-medium text-gray-500">
                    {{ selectedStudent.class_level }} · {{ selectedTerm }}
                  </p>
                </div>
              </div>

              <div class="flex shrink-0 items-center gap-2">
                <NuxtLink
                  v-if="selectedStudent.student_id || selectedStudent.id"
                  :to="`/admin/students/${selectedStudent.student_id || selectedStudent.id}`"
                  class="press inline-flex min-h-[40px] items-center rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-[var(--brand)] hover:bg-gray-50"
                  @click="closeModal"
                >
                  View profile
                </NuxtLink>
                <button
                  type="button"
                  class="press flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-200/70 hover:text-gray-900"
                  aria-label="Close"
                  @click="closeModal"
                >
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="custom-scrollbar flex-1 overflow-y-auto p-5 sm:p-6">
              <div v-if="isModalLoading" class="space-y-3" aria-busy="true">
                <div v-for="n in 5" :key="n" class="skeleton h-12 w-full"></div>
              </div>

              <div v-else-if="studentRecords.length > 0" class="space-y-4">
                <div class="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
                  <span class="text-sm font-semibold text-gray-700">Term average</span>
                  <span class="text-xl font-bold tabular-nums" :class="getScoreColorText(selectedStudent.term_average)">
                    {{ selectedStudent.term_average }}%
                  </span>
                </div>

                <ul class="divide-y divide-gray-100 rounded-xl border border-gray-200">
                  <li
                    v-for="record in studentRecords"
                    :key="record.subject"
                    class="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <span class="font-medium text-gray-800">{{ record.subject }}</span>
                    <span class="font-bold tabular-nums" :class="getScoreColorText(record.total_score)">
                      {{ record.total_score }}%
                    </span>
                  </li>
                </ul>
              </div>

              <p v-else class="py-12 text-center text-sm text-gray-400">
                No detailed records found for this student in the selected term.
              </p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Insights AI Floating Chat -->
    <div class="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      <Transition name="chat-pop">
        <div
          v-if="isChatOpen"
          class="flex h-[480px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
          role="dialog"
          aria-label="Insights AI Assistant"
        >
          <div class="flex items-center justify-between bg-[var(--brand)] px-4 py-3.5 text-white">
            <div class="flex items-center gap-2.5">
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
              <div>
                <h3 class="text-sm font-semibold leading-tight">Insights AI</h3>
                <p class="text-[11px] text-white/70">
                  Ask about {{ selectedClass === 'All' ? 'the whole school' : selectedClass }}
                </p>
              </div>
            </div>
            <button
              type="button"
              class="press flex h-10 w-10 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
              @click="isChatOpen = false"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div ref="chatContainer" class="custom-scrollbar flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
            <div
              v-for="(msg, i) in messages"
              :key="i"
              :class="[
                'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs',
                msg.role === 'user'
                  ? 'ml-auto rounded-br-sm bg-[var(--brand)] text-white'
                  : 'mr-auto rounded-bl-sm border border-gray-200 bg-white text-gray-800'
              ]"
            >
              <div v-if="msg.role === 'assistant'" v-html="formatMessage(msg.text)"></div>
              <span v-else>{{ msg.text }}</span>
            </div>

            <div v-if="isThinking" class="flex w-16 gap-1.5 rounded-2xl rounded-bl-sm border border-gray-200 bg-white p-3 shadow-xs">
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:100ms]"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:200ms]"></span>
            </div>
          </div>

          <form class="flex items-center gap-2 border-t border-gray-200 bg-white p-3" @submit.prevent="askAI">
            <label for="ai-input" class="sr-only">Ask Insights AI</label>
            <input
              id="ai-input"
              v-model="userQuery"
              placeholder="e.g., Which subject has the worst pass rate?"
              class="field h-11 flex-1 px-3"
            />
            <button
              type="submit"
              :disabled="!userQuery.trim() || isThinking"
              class="press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
              aria-label="Send message"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.send" />
              </svg>
            </button>
          </form>
        </div>
      </Transition>

      <button
        type="button"
        class="press flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-xl shadow-[var(--brand)]/30 hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
        :aria-expanded="isChatOpen"
        aria-label="Toggle Insights AI chat"
        @click="isChatOpen = !isChatOpen"
      >
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="isChatOpen ? icons.chevronDown : icons.chat" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })

const icons = {
  refresh: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
  users: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  academic: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
  warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
  trendUp: 'M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941',
  trendDown: 'M2.25 6L9 12.75l4.286-4.286a11.948 11.948 0 014.306 6.43l.776 2.898m0 0l3.182-5.511m-3.182 5.51l-5.511-3.181',
  minus: 'M5 12h14',
  bulb: 'M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18',
  pie: 'M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6zM13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z',
  grid: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z',
  bar: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
  trophy: 'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0',
  chat: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
  chevronDown: 'M19 9l-7 7-7-7',
  send: 'M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5'
}

const chartViews = [
  { label: 'Map', value: 'treemap' },
  { label: 'Rank', value: 'bar' },
  { label: 'Composition', value: 'stacked' }
]

const schoolClasses = [
  'Playgroup', 'Nursery 1', 'Nursery 2', 'Reading Readiness',
  'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'
]

// --- State ---
const selectedSession = ref('2026/2027')
const selectedTerm = ref('1st Term')
const selectedClass = ref('All')
const subjectChartType = ref('treemap')

// --- Data ---
const { data, pending, error, refresh } = await useFetch('/api/admin/insights', {
  query: computed(() => ({
    session: selectedSession.value,
    term: selectedTerm.value,
    class_level: selectedClass.value
  })),
  watch: false
})

const refreshData = async () => { await refresh() }

// --- Helpers ---
const getGenderCount = (gender) => {
  const g = data.value?.gender?.find((i) => i.gender === gender)
  return g ? Number(g.count) : 0
}

const getScoreColorText = (score) => {
  if (score >= 75) return 'text-emerald-600'
  if (score >= 60) return 'text-amber-600'
  return 'text-red-600'
}

const genderRatioPct = computed(() => {
  const m = getGenderCount('Male')
  const f = getGenderCount('Female')
  return m + f > 0 ? Math.round((m / (m + f)) * 100) : 50
})

// --- Term Delta ---
const termDeltaDisplay = computed(() => {
  const d = data.value?.termOverTerm?.delta
  if (d === null || d === undefined) return 'N/A'
  return (d >= 0 ? '+' : '') + d + '%'
})

const termDeltaIconPath = computed(() => {
  const d = data.value?.termOverTerm?.delta
  if (d > 0) return icons.trendUp
  if (d < 0) return icons.trendDown
  return icons.minus
})

const termDeltaColor = computed(() => {
  const d = data.value?.termOverTerm?.delta
  if (d === null || d === undefined) return { label: 'text-gray-500', value: 'text-gray-400', icon: 'bg-gray-100 text-gray-500' }
  if (d > 0) return { label: 'text-emerald-700', value: 'text-emerald-700', icon: 'bg-emerald-50 text-emerald-700' }
  if (d < 0) return { label: 'text-red-700', value: 'text-red-600', icon: 'bg-red-50 text-red-600' }
  return { label: 'text-gray-500', value: 'text-gray-700', icon: 'bg-gray-100 text-gray-500' }
})

// --- Narrative Banner ---
const schoolNarrative = computed(() => {
  if (!data.value) return null
  const { stats, termOverTerm, subjectPerformance, atRisk } = data.value
  const delta = termOverTerm?.delta
  const worstSub = subjectPerformance?.[subjectPerformance.length - 1]
  const bestSub = subjectPerformance?.[0]
  const atRiskCount = atRisk?.length ?? 0

  const setup = `${stats.total_students} student${stats.total_students !== 1 ? 's' : ''} enrolled ${
    selectedClass.value === 'All' ? 'across all classes' : `in ${selectedClass.value}`
  } for ${selectedTerm.value}, ${selectedSession.value}. ${stats.total_teachers} teaching staff on record.`

  let conflict = ''
  if (stats.failing_records === 0 && (delta === null || delta >= 0)) {
    conflict = `No subject entries fall below 60% this term.${delta > 0 ? ` The school average is up ${delta}% from last term.` : ''}`
  } else if (delta !== null && delta < 0) {
    conflict = `The school average dropped ${Math.abs(delta)}% from ${termOverTerm?.prev_term}, and ${stats.failing_records} subject entries remain below 60%.${worstSub ? ` ${worstSub.subject} has the lowest pass rate at ${worstSub.pass_rate}%.` : ''}`
  } else if (delta !== null && delta > 0) {
    conflict = `Average improved ${delta}% from last term, but ${stats.failing_records} subject entries still fall below 60%.${worstSub ? ` ${worstSub.subject} remains the weakest subject at ${worstSub.pass_rate}% pass rate.` : ''}`
  } else {
    conflict = `${stats.failing_records} subject entries fall below the 60% pass mark.${worstSub ? ` ${worstSub.subject} is the most at-risk subject with ${worstSub.pass_rate}% passing.` : ''}`
  }

  let resolution = ''
  if (atRiskCount > 0 && worstSub) {
    resolution = `Act on the ${atRiskCount} at-risk student${atRiskCount > 1 ? 's' : ''} now, and schedule targeted ${worstSub.subject} intervention.`
  } else if (atRiskCount > 0) {
    resolution = `Reach out to the ${atRiskCount} at-risk student${atRiskCount > 1 ? 's' : ''} this week with a structured support plan.`
  } else if (worstSub && worstSub.pass_rate < 70) {
    resolution = `No critical cases. Focus on raising ${worstSub.subject} from ${worstSub.pass_rate}%${bestSub ? `, using ${bestSub.subject} (${bestSub.pass_rate}%) as the benchmark` : ''}.`
  } else {
    resolution = `Performance is stable. Use this term as the baseline for end-of-year comparisons.`
  }

  return { setup, conflict, resolution, isPositive: delta === null || delta >= 0 }
})

// --- Narrative Chart Titles ---
const gradeNarrativeTitle = computed(() => {
  const dist = data.value?.gradeDistribution
  if (!dist?.length) return ''
  const total = dist.reduce((s, g) => s + Number(g.count), 0)
  const exc = dist.find((g) => g.grade_band === 'EXC')
  const fail = dist.find((g) => g.grade_band === 'FAIL')
  const excPct = exc ? Math.round((Number(exc.count) / total) * 100) : 0
  const failPct = fail ? Math.round((Number(fail.count) / total) * 100) : 0
  if (excPct > 30) return `Strong term: ${excPct}% of entries reached Excellent`
  if (failPct > 20) return `${failPct}% of entries are failing (<60%)`
  return 'Grade spread is mixed; monitor passing thresholds'
})

const subjectNarrativeTitle = computed(() => {
  const subs = data.value?.subjectPerformance
  if (!subs?.length) return ''
  const worst = subs[subs.length - 1]
  const highFail = subs.filter((s) => s.pass_rate < 60)
  if (highFail.length > 1) return `${highFail.length} subjects have fewer than 60% of students passing`
  if (worst?.pass_rate < 70) return `${worst.subject} is the weakest subject at ${worst.pass_rate}% pass rate`
  return 'Pass rates are healthy across all subjects this term'
})

const classNarrativeTitle = computed(() => {
  const perf = data.value?.classPerformance
  if (!perf?.length) return ''
  const hasPrev = perf.some((c) => c.prev_avg !== null)
  if (!hasPrev) return `Average scores by class (${selectedTerm.value})`
  const improved = perf.filter((c) => c.prev_avg !== null && c.current_avg > c.prev_avg).length
  const declined = perf.filter((c) => c.prev_avg !== null && c.current_avg < c.prev_avg).length
  if (improved > declined) return `${improved} of ${perf.length} classes improved from last term`
  if (declined > improved) return `${declined} of ${perf.length} classes declined vs last term`
  return 'Even split: half the classes improved, half declined vs last term'
})

// --- ApexCharts ---
const chartBase = { fontFamily: 'inherit', toolbar: { show: false } }

const gradeChartSeries = computed(() => data.value?.gradeDistribution?.map((g) => Number(g.count)) || [])
const gradeChartOptions = computed(() => ({
  chart: { ...chartBase, type: 'donut' },
  labels: data.value?.gradeDistribution?.map((g) => g.grade_band) || [],
  colors: ['#09033B', '#3b82f6', '#cbd5e1', '#ef4444'],
  plotOptions: { pie: { donut: { size: '68%', labels: { show: true, total: { show: true, label: 'Entries', fontSize: '12px', fontWeight: 700 } } } } },
  dataLabels: { enabled: false },
  legend: { position: 'bottom', fontSize: '12px', fontWeight: 600 },
  stroke: { show: false }
}))

const subjectTreemapSeries = computed(() => [{
  data: data.value?.subjectPerformance?.map((s) => ({
    x: s.subject,
    y: Number(s.total_entries),
    passRate: s.pass_rate,
    avgScore: s.avg_score,
    highScore: s.highest_score,
    lowScore: s.lowest_score,
    fillColor: s.pass_rate >= 75 ? '#10b981' : s.pass_rate >= 60 ? '#f59e0b' : '#ef4444'
  })) || []
}])

const subjectTreemapOptions = computed(() => ({
  chart: { ...chartBase, type: 'treemap' },
  legend: { show: false },
  plotOptions: { treemap: { distributed: true, enableShades: false } },
  dataLabels: {
    enabled: true,
    style: { fontSize: '15px', fontWeight: 700, colors: ['#ffffff'] },
    dropShadow: { enabled: true, top: 1, left: 1, blur: 2, color: '#000000', opacity: 0.4 },
    formatter: (text, op) => {
      const rate = op.w.config.series[op.seriesIndex].data[op.dataPointIndex].passRate
      return [text, `${rate}% Pass`]
    }
  },
  tooltip: {
    custom({ seriesIndex, dataPointIndex, w }) {
      const d = w.config.series[seriesIndex].data[dataPointIndex]
      return `
        <div class="bg-white p-3 shadow-xl rounded-xl border border-gray-200 min-w-[200px] font-sans">
          <div class="font-bold text-[#09033B] border-b border-gray-100 pb-2 mb-2">${d.x}</div>
          <div class="space-y-1.5 text-xs">
            <div class="flex justify-between"><span class="text-gray-500">Total Entries:</span> <span class="font-bold text-gray-800">${d.y}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Pass Rate:</span> <span class="font-bold text-gray-800">${d.passRate}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Avg Score:</span> <span class="font-bold text-blue-600">${d.avgScore}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Highest:</span> <span class="font-bold text-emerald-600">${d.highScore}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Lowest:</span> <span class="font-bold text-red-600">${d.lowScore}%</span></div>
          </div>
        </div>
      `
    }
  }
}))

const subjectBarSeries = computed(() => [{
  name: 'Pass Rate',
  data: data.value?.subjectPerformance?.map((s) => Number(s.pass_rate)) || []
}])

const subjectBarOptions = computed(() => ({
  chart: { ...chartBase, type: 'bar' },
  plotOptions: {
    bar: {
      horizontal: true,
      borderRadius: 4,
      dataLabels: { position: 'top' },
      colors: {
        ranges: [
          { from: 0, to: 59.9, color: '#ef4444' },
          { from: 60, to: 74.9, color: '#f59e0b' },
          { from: 75, to: 100, color: '#10b981' }
        ]
      }
    }
  },
  dataLabels: {
    enabled: true,
    formatter: (val) => val + '%',
    offsetX: 25,
    style: { fontSize: '11px', fontWeight: 700, colors: ['#374151'] }
  },
  xaxis: {
    max: 100,
    categories: data.value?.subjectPerformance?.map((s) => s.subject) || [],
    labels: { style: { fontSize: '11px', fontWeight: 600 } }
  },
  yaxis: { labels: { style: { fontSize: '12px', fontWeight: 600 } } },
  grid: { xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } },
  tooltip: {
    custom({ dataPointIndex }) {
      const sub = data.value?.subjectPerformance?.[dataPointIndex]
      if (!sub) return ''
      return `
        <div class="bg-white p-3 shadow-xl rounded-xl border border-gray-200 min-w-[200px] font-sans">
          <div class="font-bold text-[#09033B] border-b border-gray-100 pb-2 mb-2">${sub.subject}</div>
          <div class="space-y-1.5 text-xs">
            <div class="flex justify-between"><span class="text-gray-500">Total Entries:</span> <span class="font-bold text-gray-800">${sub.total_entries}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Pass Rate:</span> <span class="font-bold text-gray-800">${sub.pass_rate}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Avg Score:</span> <span class="font-bold text-blue-600">${sub.avg_score}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Highest:</span> <span class="font-bold text-emerald-600">${sub.highest_score}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Lowest:</span> <span class="font-bold text-red-600">${sub.lowest_score}%</span></div>
          </div>
        </div>
      `
    }
  }
}))

const subjectStackedSeries = computed(() => [
  { name: 'Passed', data: data.value?.subjectPerformance?.map((s) => Number(s.pass_count)) || [] },
  { name: 'Failed', data: data.value?.subjectPerformance?.map((s) => Number(s.fail_count)) || [] }
])

const subjectStackedOptions = computed(() => ({
  chart: { ...chartBase, type: 'bar', stacked: true },
  colors: ['#10b981', '#ef4444'],
  plotOptions: {
    bar: { horizontal: true, borderRadius: 3, dataLabels: { total: { enabled: true, style: { fontSize: '11px', fontWeight: 700 } } } }
  },
  dataLabels: { enabled: true, formatter: (val) => val > 0 ? val : '', style: { fontSize: '11px' } },
  xaxis: { categories: data.value?.subjectPerformance?.map((s) => s.subject) || [], labels: { show: false } },
  yaxis: { labels: { style: { fontSize: '12px', fontWeight: 600 } } },
  legend: { position: 'top', horizontalAlign: 'right', fontSize: '12px', fontWeight: 600, markers: { radius: 4 } },
  grid: { xaxis: { lines: { show: false } }, yaxis: { lines: { show: false } } },
  tooltip: {
    custom({ seriesIndex, dataPointIndex, w }) {
      const sub = data.value?.subjectPerformance?.[dataPointIndex]
      if (!sub) return ''
      const count = w.config.series[seriesIndex].data[dataPointIndex]
      const seriesName = w.config.series[seriesIndex].name
      const rate = seriesIndex === 0 ? sub.pass_rate : +(100 - sub.pass_rate).toFixed(1)
      return `
        <div class="bg-white p-3 shadow-xl rounded-xl border border-gray-200 min-w-[200px] font-sans">
          <div class="font-bold text-[#09033B] border-b border-gray-100 pb-2 mb-2">${sub.subject}</div>
          <div class="space-y-1.5 text-xs">
            <div class="flex justify-between bg-gray-50 p-1.5 rounded-lg border border-gray-100"><span class="text-gray-700 font-semibold">${seriesName}:</span> <span class="font-bold text-[#09033B]">${count} (${rate}%)</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Total Entries:</span> <span class="font-bold text-gray-800">${sub.total_entries}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Avg Score:</span> <span class="font-bold text-blue-600">${sub.avg_score}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Highest:</span> <span class="font-bold text-emerald-600">${sub.highest_score}%</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Lowest:</span> <span class="font-bold text-red-600">${sub.lowest_score}%</span></div>
          </div>
        </div>
      `
    }
  }
}))

const classChartSeries = computed(() => {
  const perf = data.value?.classPerformance || []
  const hasPrev = perf.some((c) => c.prev_avg !== null)
  const series = [{ name: selectedTerm.value, data: perf.map((c) => Number(c.current_avg ?? 0)) }]
  if (hasPrev) {
    series.push({
      name: data.value?.termOverTerm?.prev_term || 'Previous',
      data: perf.map((c) => c.prev_avg !== null ? Number(c.prev_avg) : 0)
    })
  }
  return series
})

const classChartOptions = computed(() => {
  const perf = data.value?.classPerformance || []
  const hasPrev = perf.some((c) => c.prev_avg !== null)
  return {
    chart: { ...chartBase, type: 'bar' },
    plotOptions: { bar: { borderRadius: 4, columnWidth: hasPrev ? '60%' : '45%', dataLabels: { position: 'top' } } },
    colors: ['#09033B', '#cbd5e1'],
    dataLabels: {
      enabled: true,
      offsetY: -18,
      style: { fontSize: '11px', colors: ['#09033B', '#94a3b8'] },
      formatter: (val) => val > 0 ? val + '%' : ''
    },
    xaxis: {
      categories: perf.map((c) => c.class_level),
      labels: { style: { fontSize: '11px', fontWeight: 600 } },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: { max: 100, labels: { formatter: (val) => val + '%', style: { fontSize: '11px' } } },
    legend: { show: hasPrev, position: 'top', horizontalAlign: 'right', fontSize: '12px', fontWeight: 600, markers: { radius: 4 } },
    grid: { show: false },
    tooltip: { y: { formatter: (val) => val + '%' } }
  }
})

// --- Student Modal ---
const selectedStudent = ref(null)
const studentRecords = ref([])
const isModalLoading = ref(false)

const openModal = async (student) => {
  selectedStudent.value = student
  isModalLoading.value = true
  studentRecords.value = []
  try {
    const res = await $fetch('/api/admin/student-term-results', {
      query: { student_id: student.student_id || student.id, session: selectedSession.value, term: selectedTerm.value }
    })
    studentRecords.value = res.records || []
  } catch (err) {
    console.error(err)
  } finally {
    isModalLoading.value = false
  }
}

const closeModal = () => {
  selectedStudent.value = null
  studentRecords.value = []
}

watch(selectedStudent, (open) => {
  if (typeof document !== 'undefined') document.body.style.overflow = open ? 'hidden' : ''
})

// --- Insights AI Chat ---
const isChatOpen = ref(false)
const userQuery = ref('')
const isThinking = ref(false)
const chatContainer = ref(null)
const messages = ref([
  { role: 'assistant', text: 'Hello! I have access to all student records, subject pass rates, and term-over-term trends. What would you like to explore?' }
])

const scrollToBottom = () => nextTick(() => chatContainer.value?.scrollTo({ top: chatContainer.value.scrollHeight, behavior: 'smooth' }))
const formatMessage = (text) => text.replace(/\n/g, '<br>')

const askAI = async () => {
  if (!userQuery.value.trim()) return
  const question = userQuery.value.trim()
  messages.value.push({ role: 'user', text: question })
  userQuery.value = ''
  isThinking.value = true
  scrollToBottom()
  try {
    const res = await $fetch('/api/admin/chat', {
      method: 'POST',
      body: { message: question, context: { session: selectedSession.value, term: selectedTerm.value, class_level: selectedClass.value } }
    })
    messages.value.push({ role: 'assistant', text: res.reply })
  } catch {
    messages.value.push({ role: 'assistant', text: 'I am having trouble connecting right now. Please try again.' })
  } finally {
    isThinking.value = false
    scrollToBottom()
  }
}

// --- Keyboard Escape ---
const onKeydown = (e) => {
  if (e.key !== 'Escape') return
  if (selectedStudent.value) closeModal()
  else if (isChatOpen.value) isChatOpen.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<style scoped>
/* ---------- Tokens ---------- */
.insights-page {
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

.stat-label {
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6b7280;
}

.stat-value {
  margin-top: 0.375rem;
  font-size: 1.875rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

/* ---------- Press & Inputs ---------- */
.press {
  touch-action: manipulation;
  cursor: pointer;
  transition: transform 100ms ease-out, background-color 150ms ease-out, color 150ms ease-out, opacity 150ms ease-out;
}
.press:active:not(:disabled) { transform: scale(0.97); }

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
  min-height: 36px;
  align-items: center;
  border-radius: 0.6rem;
  padding: 0 0.75rem;
  font-size: 0.75rem;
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

/* ---------- Modal & Chat ---------- */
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
  max-width: 36rem;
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
.modal-enter-active .modal-panel { transition: transform 340ms var(--ease-out), opacity 220ms ease-out; }
.modal-leave-active { transition: opacity 180ms ease-out; }
.modal-leave-active .modal-panel { transition: transform 220ms var(--ease-out), opacity 180ms ease-out; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal-panel, .modal-leave-to .modal-panel { opacity: 0; transform: translateY(24px) scale(0.98); }

.chat-pop-enter-active { transition: transform 280ms var(--ease-out), opacity 200ms ease-out; transform-origin: bottom right; }
.chat-pop-leave-active { transition: transform 180ms var(--ease-out), opacity 150ms ease-in; transform-origin: bottom right; }
.chat-pop-enter-from, .chat-pop-leave-to { opacity: 0; transform: translateY(12px) scale(0.94); }

/* ---------- Scrollbar & Accessibility ---------- */
.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }

@media (prefers-reduced-motion: reduce) {
  .skeleton, .panel-in { animation: none; }
  .press:active:not(:disabled) { transform: none; }
  .modal-enter-active, .modal-leave-active,
  .modal-enter-active .modal-panel, .modal-leave-active .modal-panel,
  .chat-pop-enter-active, .chat-pop-leave-active { transition: opacity 150ms ease; }
  .modal-enter-from .modal-panel, .modal-leave-to .modal-panel,
  .chat-pop-enter-from, .chat-pop-leave-to { transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .modal-root { background: rgb(9 3 59 / 0.75); -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .card { border-color: #6b7280; }
}
</style>