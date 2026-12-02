<template>
  <div class="min-h-screen bg-gray-100 p-4 print:min-h-0 print:bg-white print:p-0 font-sans">
    
    <div class="max-w-[297mm] mx-auto mb-6 flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
      <NuxtLink :to="backLink" class="text-gray-600 hover:text-[#09033B] text-sm flex items-center gap-1 font-bold">
        <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
        Back to Dashboard
      </NuxtLink>
      
      <div class="flex flex-wrap justify-center gap-3 items-center w-full md:w-auto">
        <select v-model="session" class="border border-gray-300 rounded px-2 py-2 text-sm bg-white focus:ring-[#09033B] flex-1 md:flex-none">
          <option>2025/2026</option>
          <option>2026/2027</option>
        </select>
        <select v-model="term" class="border border-gray-300 rounded px-2 py-2 text-sm bg-white focus:ring-[#09033B] flex-1 md:flex-none">
          <option>1st Term</option>
          <option>2nd Term</option>
          <option>3rd Term</option>
        </select>

        <button 
          @click="downloadPDF" 
          :disabled="isGenerating"
          class="text-white px-6 py-2 rounded shadow font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all w-full md:w-auto"
          style="background-color: #09033B;"
        >
          <UIcon v-if="isGenerating" name="i-heroicons-arrow-path" class="w-4 h-4 animate-spin" />
          <UIcon v-else name="i-heroicons-arrow-down-tray" class="w-4 h-4" />
          {{ isGenerating ? 'Generating...' : 'Download PDF' }}
        </button>
      </div>
    </div>

    <!-- Mobile Summary View (hidden on print) -->
    <div class="block md:hidden print:hidden max-w-md mx-auto space-y-4 pb-20">
      
      <div class="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-sm flex gap-3 items-start">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div class="text-sm text-amber-900">
          <p class="font-bold">Simplified Mobile View</p>
          <p class="leading-snug mt-1 text-xs">
            This is a summary. For the official report with signatures, grading keys, and comments, please tap <strong class="text-black">Download PDF</strong> above.
          </p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-200" v-if="data">
        <div class="flex items-center gap-3 mb-4">
          <img src="/img/logo.png" class="h-12 w-12 object-contain" />
          <div>
            <h1 class="font-bold text-[#09033B] text-lg leading-tight">Student Profile</h1>
            <p class="text-xs text-gray-500">{{ session }} - {{ term }}</p>
          </div>
        </div>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between gap-2 border-b border-gray-100 pb-1">
            <span class="text-gray-500 shrink-0">Name</span>
            <span class="font-bold text-gray-900 text-right truncate">{{ data.student.last_name }}, {{ data.student.first_name }}</span>
          </div>
          <div class="flex justify-between gap-2 border-b border-gray-100 pb-1">
            <span class="text-gray-500 shrink-0">Class</span>
            <span class="font-bold text-gray-900 text-right truncate">{{ data.student.class_level }}</span>
          </div>
          <div class="flex justify-between gap-2">
            <span class="text-gray-500 shrink-0">Admission No</span>
            <span class="font-bold text-gray-900 text-right truncate">{{ data.student.admission_number }}</span>
          </div>
        </div>
      </div>

      <div v-for="sub in data?.academics" :key="sub.subject" class="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div class="mb-3 border-b border-gray-100 pb-2">
          <h3 class="font-black text-[#09033B] text-base uppercase tracking-wide">{{ sub.subject }}</h3>
        </div>
        
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <div class="grid grid-cols-3 gap-2 mb-3 text-center">
            <div class="flex flex-col">
              <span class="text-[10px] text-gray-400 font-bold uppercase">1st CA</span>
              <span class="font-bold text-gray-700 text-sm">{{ formatScore(sub.ca1) || '-' }}</span>
            </div>
            <div class="flex flex-col border-l border-gray-200">
              <span class="text-[10px] text-gray-400 font-bold uppercase">2nd CA</span>
              <span class="font-bold text-gray-700 text-sm">{{ formatScore(sub.ca2) || '-' }}</span>
            </div>
            <div class="flex flex-col border-l border-gray-200">
              <span class="text-[10px] text-gray-400 font-bold uppercase">Exam</span>
              <span class="font-bold text-gray-700 text-sm">{{ formatScore(sub.exam) || '-' }}</span>
            </div>
          </div>

          <div class="h-px bg-gray-200 w-full mb-3"></div>

          <div class="flex justify-between items-center px-2">
            <div>
              <span class="text-[10px] text-gray-400 font-bold uppercase block">Total Score</span>
              <span class="font-black text-xl text-[#09033B]">{{ getDisplayTotal(sub) || '-' }}</span>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-gray-400 font-bold uppercase block">Grade</span>
              <span class="inline-block bg-[#09033B] text-white text-xs font-bold px-3 py-1 rounded-full min-w-[40px] text-center">
                {{ getDisplayTotal(sub) ? getGrade(sub.total) : '-' }}
              </span>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Official A4 Landscape Report Card -->
    <div 
      ref="reportContent" 
      class="report-sheet w-[297mm] h-[210mm] bg-white relative flex shadow-2xl mx-auto
             fixed top-0 left-[-9999px] md:static md:left-auto md:top-auto"
      style="color: #000000; font-family: 'Times New Roman', Times, serif; overflow: hidden; box-sizing: border-box; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);"
    >
      
      <div style="width: 80%; margin: 7px; padding: 25px; display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: hidden; box-sizing: border-box; border-radius: 2%; border: 2px solid #000;">
        
        <!-- Header -->
        <div class="flex items-center justify-between border-b-2 pb-3 mb-3 shrink-0" style="border-bottom-color: #000000;">
          <div class="flex-1 flex items-center gap-4 min-w-0">
            <img 
              id="schoolLogoMain" 
              src="/img/logo.png" 
              alt="TCAD Logo" 
              class="h-14 w-14 object-contain shrink-0" 
              crossorigin="anonymous" 
            />
            <div class="min-w-0">
              <h1 style="font-size: 22px; font-weight: 900; color: #000000; margin: 0; text-transform: uppercase; font-family: 'EB Garamond', serif; white-space: nowrap;">
                The Covenant Academy
              </h1>
              <p style="font-size: 9px; font-weight: bold; color: #4b5563; margin: 0; letter-spacing: 1px; font-family: 'EB Garamond', serif;">
                ......The School of Tomorrow
              </p>
            </div>
          </div>

          <div class="text-right shrink-0">
            <div style="background-color: #000000; color: #ffffff; padding: 4px 12px; font-weight: 700; text-transform: uppercase; font-size: 11px; white-space: nowrap;">
              {{ term }} PROGRESS REPORT | {{ session }}
            </div>
          </div>
        </div>

        <!-- Student Bio Strip (locked single-line truncation) -->
        <div v-if="data" class="grid grid-cols-4 gap-2 mb-3 p-2 rounded shrink-0" style="background-color: #ffffff; font-size: 10px; font-family: 'Times New Roman', Times, serif;">
          <div class="col-span-2 border-r pr-2 min-w-0" style="border-color: #d1d5db;">
            <p style="color: #666666; font-size: 8px; font-weight: bold;">STUDENT NAME</p>
            <p class="report-clamp" style="font-weight: 900; text-transform: uppercase;">{{ data.student.last_name }}, {{ data.student.first_name }}</p>
          </div>
          <div class="border-r px-2 min-w-0" style="border-color: #d1d5db;">
            <p style="color: #666666; font-size: 8px; font-weight: bold;">ADMISSION NO</p>
            <p class="report-clamp" style="font-weight: 900;">{{ data.student.admission_number }}</p>
          </div>
          <div class="px-2 min-w-0">
            <p style="color: #666666; font-size: 8px; font-weight: bold;">CLASS</p>
            <p class="report-clamp" style="font-weight: 900;">{{ data.student.class_level }}</p>
          </div>
        </div>

        <!-- Academic Table (fixed layout + clipped overflow so footer never shifts) -->
        <div style="flex: 1; min-height: 0; overflow: hidden;">
          <table style="width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 8.5px;">
            <thead>
              <tr style="background-color: #f5f5f5;">
                <th style="width: 30%; font-weight: 800; padding: 4px; text-align: left; vertical-align: middle;">SUBJECT</th>
                <th colspan="2" style="font-weight: 600; padding: 2px; text-align: center;">COGNITIVE 20%/40%</th>
                <th colspan="4" style="font-weight: 600; padding: 2px; text-align: center;"></th>
                <th style="font-weight: 800; text-align: center; background-color: #f5f5f5; width: 8%; vertical-align: middle;">EXAM</th>
                <th style="font-weight: 800; text-align: center; width: 8%; background-color: #ff8080; vertical-align: middle;">TOTAL</th>
                <th style="font-weight: 800; text-align: center; width: 6%; vertical-align: middle;">GRADE</th>
              </tr>
              <tr style="background-color: #f5f5f5; font-size: 7.5px;">
                <th style="border-top: none; height: 0px; padding: 0;"></th> 
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">1st CA</th>
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">2nd CA</th>
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">Assgnment</th>
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">Class Exercise</th>
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">Affective</th>
                <th style="font-size: 9.5px; font-weight: 700; padding: 5px 4px; width: 8%;">Psycomotor</th>
                <th style="font-size: 9px; font-weight: 800; text-align: center; width: 8%; background-color: #f5f5f5; vertical-align: middle;">40/60</th>
                <th style="font-size: 9px; font-weight: 800; text-align: center; width: 8%; background-color: #ff8080; vertical-align: middle;">100</th>
                <th style="border-top: none; height: 0px; padding: 0;"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sub in data?.academics" :key="sub.subject" style="font-family: 'Times New Roman', Times, serif;">
                <td class="report-clamp" style="padding: 1.5px 5px; font-weight: 600; font-size: 11px;">{{ sub.subject }}</td>
                <td v-for="key in ['ca1', 'ca2', 'assignment', 'class_ex', 'affective', 'psychomotor']" :key="key" class="report-clamp" style="text-align: center; font-size: 12px;">
                  {{ formatScore(sub[key]) }}
                </td>
                <td class="report-clamp" style="font-size:12px; text-align: center; padding-bottom: 2px; font-weight: 700; background-color: #f9fafb;">{{ formatScore(sub.exam) }}</td>
                <td class="report-clamp" style="font-size:12px; text-align: center; padding-bottom: 2px; font-weight: 700; background-color: #ff8080;">{{ getDisplayTotal(sub) }}</td>
                <td class="report-clamp" style="font-size:12px; text-align: center; padding-bottom: 2px; font-weight: 700;">{{ getDisplayTotal(sub) ? getGrade(sub.total) : '' }}</td>
              </tr>
              <tr v-for="i in Math.max(0, 18 - (data?.academics?.length || 0))" :key="'empty'+i">
                <td v-for="c in 10" :key="c" style="border: 1px solid #000; height: 16px;"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer (pinned with shrink-0 and single-line clipping on teacher meta fields) -->
        <div class="shrink-0" style="margin-top: 10px; border-top: 2px solid #000; padding-top: 10px;">
          <div style="display: flex; gap: 20px;">
            <div style="flex: 1; min-width: 0; border: 1px solid #cccccc; padding: 5px;">
              <p style="font-size: 8px; font-weight: 900; margin-bottom: 3px;">GRADING KEY</p>
              <div style="display: grid; grid-template-columns: 1fr 1fr; font-size: 7.5px; font-weight: bold;">
                <div style="display: flex; flex-direction: column;">
                  <span>EXC: EXCELLENT</span>
                  <span>VG: VERY GOOD</span>
                  <span>G: GOOD</span>
                </div>
                <div style="display: flex; flex-direction: column;">
                  <span>S: SATISFACTORY</span>
                  <span>NI: NEEDS IMPROVEMENT</span>
                  <span>NGI: NEEDS GREAT IMPROVEMENT</span>
                </div>
              </div>
            </div>

            <div style="flex: 1.5; min-width: 0; border: 1px solid #000; padding: 5px; background-color: #fcfcfc; font-family: 'Times New Roman', Times, serif;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; font-size: 10px; font-weight: bold;">
                <div style="min-width: 0;">
                  <p class="report-clamp">TOTAL PACES: <span style="font-weight: 900; color: #000;">{{ data?.meta?.total_paces || '--' }}</span></p>
                  <p class="report-clamp">PACE AVERAGE: <span style="font-weight: 900; color: #000;">{{ data?.meta?.pace_average || '--' }}</span></p>
                  <p class="report-clamp">READING COMP.: <span style="font-weight: 900; color: #000;">{{ data?.meta?.reading_comprehension || '--' }}</span></p>
                </div>
                <div style="text-align: right; min-width: 0;">
                  <p class="report-clamp">DAYS ABSENT: <span style="font-weight: 900; color: #000000;">{{ data?.meta?.days_absent || '0' }}</span></p>
                  <p class="report-clamp">NEXT TERM BEGINS: <span style="font-weight: 900; color: #000000;">{{ formatDate(data?.meta?.next_term_begins) }}</span></p>
                </div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 5px; font-family: 'Times New Roman', Times, serif;">
             <div style="font-size: 8px; color: #555555; width: 40%;">
               <p>* Class Exercise: Quiz, Debates, Projects.</p>
               <p>* Affective: Attendance, Appearance, Honesty, Punctuality.</p>
               <p>* Psychomotor: Note copying, Practicals, Clubs.</p>
             </div>
             <div style="display: flex; gap: 30px;">
                <div style="text-align: center; width: 110px; border-top: 1px solid #000; font-size: 8px; font-weight: bold; padding-top: 2px;">GENERAL COMMENTS</div>
                <div style="text-align: center; width: 110px; border-top: 1px solid #000; font-size: 8px; font-weight: bold; padding-top: 2px;">PRINCIPAL SIGNATURE</div>
                <div style="text-align: center; width: 110px; border-top: 1px solid #000; font-size: 8px; font-weight: bold; padding-top: 2px;">PARENT SIGNATURE</div>
             </div>
          </div>
        </div>
      </div>

      <!-- Right Sidebar: The Way of TCA -->
      <div style="width: 20%; background-color: #fdfdfd; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 30px 5px; box-sizing: border-box; overflow: hidden; font-family: 'Times New Roman', Times, serif;">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center;">
          <h3 style="font-weight: 700; font-size: 16px; color: #000000; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 5px;">The Way of <span style="background: black; color: #ffffff; padding-top: 20px; padding-bottom: 8px;">TCA</span></h3>
          <div style="display: flex; gap: 2px;">
            <div v-for="i in 7" :key="i" style="width: 5px; height: 5px; background-color: #000000; border-radius: 50%;"></div>
          </div>
          <div v-for="(line, index) in wayOfTca" :key="index" style="display: flex; flex-direction: column; align-items: center; gap: 12px;">
            <p style="font-size: 14px; font-weight: 500; text-transform: uppercase; color: #1e293b; margin: 0; line-height: 1.3; max-width: 150px;">{{ line }}</p>
            <div v-if="index < wayOfTca.length - 1" style="width: 5px; height: 5px; background-color: #000000; border-radius: 50%;"></div>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 15px; width: 100%;">
          <img src="/img/logo.png" alt="TCAD Logo" class="h-28 w-28 object-contain" crossorigin="anonymous" />
          <div style="width: 100px; height: 60px; background-color: #000000;"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import jsPDF from 'jspdf'
import { toPng } from 'html-to-image'

const { user } = useUserSession()
const route = useRoute()
const studentId = route.params.id

const session = ref(String(route.query.session || '2026/2027'))
const term = ref(String(route.query.term || '1st Term'))
const isGenerating = ref(false)
const reportContent = ref(null)

const wayOfTca = [
  'to seek the exceptional',
  'to serve with humility',
  'to live with tolerance',
  'to care with compassion',
  'to work in unity',
  'to give with joyfulness',
  'to work in the fear of the lord',
  'that is the way of tca'
]

const { data, refresh } = await useFetch('/api/report-card', {
  params: { student_id: studentId, session, term }
})

watch([session, term], () => refresh())

const userRole = computed(() => user.value?.role || 'teacher')
const backLink = computed(() => userRole.value === 'admin' ? `/admin/students/${studentId}` : '/teacher/dashboard')

const hasAnyScore = (sub) => {
  const fields = ['ca1', 'ca2', 'assignment', 'class_ex', 'affective', 'psychomotor', 'exam']
  return fields.some((f) => sub[f] !== null && sub[f] !== undefined && sub[f] !== '' && sub[f] !== 0 && sub[f] !== '0')
}

const getDisplayTotal = (sub) => {
  if (!hasAnyScore(sub)) return ''
  return (sub.total === 0 || sub.total === '0') ? '' : sub.total
}

const formatScore = (val) => {
  if (val === null || val === undefined || val === '' || val === 0 || val === '0') return ''
  return val
}

const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString() : 'TBA'

const getGrade = (s) => {
  if (s >= 80) return 'EXC'
  if (s >= 70) return 'VG'
  if (s >= 60) return 'G'
  if (s >= 55) return 'S'
  if (s >= 50) return 'NI'
  return 'NGI'
}

const downloadPDF = async () => {
  if (!reportContent.value) return
  isGenerating.value = true

  try {
    window.scrollTo(0, 0)
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 400))

    const element = reportContent.value
    const width = element.offsetWidth
    const height = element.offsetHeight

    const imgData = await toPng(element, {
      quality: 1.0,
      pixelRatio: 4,
      width,
      height,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
        margin: '0',
        padding: '0',
        left: '0',
        top: '0',
        position: 'static',
        boxShadow: 'none'
      }
    })

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    })

    pdf.addImage(imgData, 'PNG', 0, 0, 297, 210, undefined, 'FAST')

    const fileName = `${data.value?.student?.last_name || 'Report'}_Progress_Report_${session.value}_${term.value}.pdf`
    pdf.save(fileName)
  } catch (err) {
    console.error('PDF Generation Error:', err)
    alert(`PDF Failed: ${err.message}`)
  } finally {
    isGenerating.value = false
  }
}
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&display=swap');

.report-clamp {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@page {
  size: A4 landscape;
  margin: 0;
}

@media print {
  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    width: 297mm !important;
    height: 210mm !important;
    overflow: hidden !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .report-sheet {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 297mm !important;
    height: 210mm !important;
    margin: 0 !important;
    box-shadow: none !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
}
</style>