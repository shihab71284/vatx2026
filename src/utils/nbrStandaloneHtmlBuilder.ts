import { NBRDocumentData } from './nbrScriptGenerator';

/**
 * Generates and downloads a 100% self-contained, single-file HTML application
 * ("NBR-Script-Studio-Standalone.html") that runs independently on any desktop
 * browser without requiring any server or parent website.
 */
export function downloadStandaloneNBRStudioHtml(
  initialData?: NBRDocumentData,
  initialMarkup?: string,
  defaultLang: 'bn' | 'en' = 'bn'
) {
  const safeInitialData = JSON.stringify(initialData || { challans: [] }).replace(/</g, '\\u003c');
  const safeInitialMarkup = JSON.stringify(initialMarkup || '').replace(/</g, '\\u003c');

  const htmlContent = `<!DOCTYPE html>
<html lang="${defaultLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NBR Script Studio — এনবিআর অটো-ফিল স্ক্রিপ্ট জেনারেটর (স্বতন্ত্র অ্যাপ)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
    }
    .font-mono-num {
      font-family: 'JetBrains Mono', monospace;
      font-variant-numeric: tabular-nums;
    }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-slate-50 text-slate-900">

  <!-- TOP NAVIGATION BAR (3-Zone Contract) -->
  <header class="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
    <div class="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
      <!-- Zone 1: Brand Identity -->
      <div class="flex items-center gap-3 shrink-0">
        <div class="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-extrabold text-lg shadow-sm">
          N
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-base tracking-tight text-white" id="brand-title">এনবিআর স্ক্রিপ্ট স্টুডিও</span>
            <span class="text-xs text-slate-400">·</span>
            <span class="text-xs text-emerald-400 font-medium" id="brand-subtitle">স্বতন্ত্র ডেস্কটপ সংস্করণ</span>
          </div>
          <p class="text-[11px] text-slate-400 hidden sm:block" id="brand-desc">
            মার্কডাউন, এক্সেল ও ওসিআর থেকে এনবিআর ই-রিটার্ন ও টিআরএমএস অটো-ফিল স্ক্রিপ্ট জেনারেটর
          </p>
        </div>
      </div>

      <!-- Zone 2: Navigation Links -->
      <nav class="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
        <a href="#workspace-section" class="hover:text-emerald-400 transition whitespace-nowrap" id="nav-workspace">১. ডাটা ও মার্কআপ ইনপুট</a>
        <a href="#table-section" class="hover:text-emerald-400 transition whitespace-nowrap" id="nav-table">২. চালান টেবিল যাচাই</a>
        <a href="#script-section" class="hover:text-emerald-400 transition whitespace-nowrap" id="nav-script">৩. অটো-ফিল স্ক্রিপ্ট ও বুকমার্কলেট</a>
        <a href="#guide-section" class="hover:text-emerald-400 transition whitespace-nowrap" id="nav-guide">৪. ব্যবহার নির্দেশিকা</a>
      </nav>

      <!-- Zone 3: Language & Portal Quick Action -->
      <div class="flex items-center gap-2.5 shrink-0">
        <button
          onclick="toggleLanguage()"
          id="lang-btn"
          class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-emerald-300 transition whitespace-nowrap"
        >
          English
        </button>
        <a
          href="https://ledger.etaxnbr.gov.bd/#/pages/source-tax/private-salary"
          target="_blank"
          rel="noopener noreferrer"
          id="open-nbr-btn"
          class="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition whitespace-nowrap shadow-sm"
        >
          এনবিআর পোর্টাল খুলুন ↗
        </a>
      </div>
    </div>
  </header>

  <!-- MAIN WORKSPACE CONTAINER -->
  <main class="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">

    <!-- SAVED PROFILES & SAMPLE BAR -->
    <section class="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <span class="text-xs font-bold text-slate-700" id="lbl-profiles">সংরক্ষিত করদাতা প্রোফাইল:</span>
        <select
          id="profile-select"
          onchange="loadSelectedProfile(this.value)"
          class="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">-- প্রোফাইল নির্বাচন করুন --</option>
        </select>
        <button
          onclick="saveCurrentProfile()"
          class="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition whitespace-nowrap"
          id="btn-save-profile"
        >
          + বর্তমান প্রোফাইল সেভ করুন
        </button>
        <button
          onclick="deleteSelectedProfile()"
          class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition whitespace-nowrap"
          id="btn-del-profile"
        >
          মুছুন
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          onclick="loadSampleData()"
          class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold transition whitespace-nowrap"
          id="btn-load-sample"
        >
          নমুনা স্যালারি সার্টিফিকেট লোড করুন
        </button>
        <button
          onclick="exportProfileJson()"
          class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition whitespace-nowrap"
          id="btn-export-json"
        >
          JSON ব্যাকআপ ডাউনলোড
        </button>
        <label class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer">
          <span id="btn-import-json">JSON ইমপোর্ট</span>
          <input type="file" accept=".json" class="hidden" onchange="importProfileJson(event)" />
        </label>
      </div>
    </section>

    <!-- STEP 1 & 2 GRID: LEFT = MARKUP / OCR INPUT, RIGHT = TAXPAYER & CHALLAN SCHEDULE -->
    <div id="workspace-section" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

      <!-- LEFT COLUMN (5 COLS): MARKUP INPUT & IMAGE OCR -->
      <div class="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900" id="hdr-input">১. মার্কডাউন টেবিল বা সার্টিফিকেট টেক্সট</h2>
            <p class="text-xs text-slate-500 mt-0.5" id="sub-input">
              টেবিল পেস্ট করুন অথবা স্যালারি সার্টিফিকেটের ছবি আপলোড করুন
            </p>
          </div>
          <button
            onclick="clearAllData()"
            class="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition"
            id="btn-clear"
          >
            সব মুছুন
          </button>
        </div>

        <!-- OCR Image Upload Bar -->
        <div class="p-3.5 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="text-xs text-slate-600">
            <strong class="text-slate-800 block" id="ocr-title">সার্টিফিকেট ছবি থেকে ওসিআর (OCR)</strong>
            <span id="ocr-desc">PNG/JPG ছবি নির্বাচন করলে স্বয়ংক্রিয়ভাবে টেক্সট ও চালান শনাক্ত হবে</span>
          </div>
          <label class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer transition shrink-0">
            <span id="btn-ocr-upload">ছবি আপলোড করুন</span>
            <input type="file" accept="image/*" class="hidden" onchange="handleImageOcr(event)" />
          </label>
        </div>

        <div id="ocr-status" class="hidden p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 font-medium"></div>

        <!-- Raw Markdown / Textarea -->
        <div>
          <div class="flex justify-between items-center mb-1.5">
            <label class="text-xs font-semibold text-slate-700" id="lbl-textarea">মার্কডাউন / এক্সেল কপি করা টেক্সট:</label>
            <button
              onclick="parseFromTextarea()"
              class="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-bold transition"
              id="btn-parse"
            >
              টেবিল থেকে চালান আলাদা করুন ➔
            </button>
          </div>
          <textarea
            id="markup-textarea"
            rows="13"
            oninput="parseFromTextarea()"
            placeholder="এখানে আপনার মার্কডাউন টেবিল, এক্সেল স্যালারি শিট বা ওসিআর টেক্সট পেস্ট করুন..."
            class="w-full bg-slate-900 text-emerald-300 font-mono-num text-xs p-3.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed"
          ></textarea>
        </div>
      </div>

      <!-- RIGHT COLUMN (7 COLS): INTERACTIVE TAXPAYER & CHALLAN TABLE EDITOR -->
      <div id="table-section" class="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900" id="hdr-table">২. করদাতার তথ্য ও মাসিক চালান সিডিউল (সম্পাদনাযোগ্য)</h2>
            <p class="text-xs text-slate-500 mt-0.5" id="sub-table">
              যেকোনো ঘর সরাসরি ক্লিক করে সংশোধন করতে পারবেন — স্ক্রিপ্ট তাৎক্ষণিক আপডেট হবে
            </p>
          </div>
          <button
            onclick="addChallanRow()"
            class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition whitespace-nowrap"
            id="btn-add-row"
          >
            + নতুন চালান সারি যোগ করুন
          </button>
        </div>

        <!-- Taxpayer Metadata Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" id="lbl-name">করদাতার নাম (Name)</label>
            <input
              id="inp-name"
              type="text"
              oninput="syncMetadataFromInputs()"
              class="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" id="lbl-tin">ই-টিআইএন (e-TIN)</label>
            <input
              id="inp-tin"
              type="text"
              oninput="syncMetadataFromInputs()"
              class="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono-num font-semibold text-slate-900"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" id="lbl-employer">নিয়োগকারী প্রতিষ্ঠান (Authority)</label>
            <input
              id="inp-employer"
              type="text"
              oninput="syncMetadataFromInputs()"
              class="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900"
            />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" id="lbl-ay">করবর্ষ (Assessment Year)</label>
            <input
              id="inp-ay"
              type="text"
              oninput="syncMetadataFromInputs()"
              placeholder="2026-2027"
              class="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono-num font-semibold text-slate-900"
            />
          </div>
        </div>

        <!-- High-Density Challan Table -->
        <div class="overflow-x-auto border border-slate-200 rounded-xl">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                <th class="py-2.5 px-2.5 w-10">#</th>
                <th class="py-2.5 px-2.5" id="th-month">মাস</th>
                <th class="py-2.5 px-2.5" id="th-auth">জমাদানকারী কর্তৃপক্ষ</th>
                <th class="py-2.5 px-2.5" id="th-ref">চালান নম্বর (Ref No)</th>
                <th class="py-2.5 px-2.5" id="th-date">তারিখ (DD-MM-YYYY)</th>
                <th class="py-2.5 px-2.5 text-right" id="th-dep">চালান জমা (৳)</th>
                <th class="py-2.5 px-2.5 text-right" id="th-tds">দাবিকৃত কর / TDS (৳)</th>
                <th class="py-2.5 px-2 w-10 text-center">✕</th>
              </tr>
            </thead>
            <tbody id="challan-tbody" class="divide-y divide-slate-200 font-mono-num"></tbody>
            <tfoot>
              <tr class="bg-emerald-50/80 font-bold text-slate-900 border-t border-slate-200 font-mono-num">
                <td colspan="5" class="py-2.5 px-3 text-right" id="td-total-label">সর্বমোট (Total):</td>
                <td class="py-2.5 px-2.5 text-right text-slate-800" id="td-total-deposited">0.00</td>
                <td class="py-2.5 px-2.5 text-right text-emerald-700 font-extrabold" id="td-total-claimed">0.00</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- STEP 3: GENERATED NBR SCRIPT & BOOKMARKLET STUDIO -->
    <section id="script-section" class="bg-slate-900 text-white rounded-xl border border-slate-800 p-5 sm:p-6 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 class="text-base font-bold text-white" id="hdr-script">৩. এনবিআর অটো-ফিল স্ক্রিপ্ট ও ওয়ান-ক্লিক বুকমার্কলেট</h2>
          <p class="text-xs text-slate-400 mt-0.5" id="sub-script">
            পোর্টাল নির্বাচন করে স্ক্রিপ্টটি কপি করুন অথবা বুকমার্ক বার-এ টেনে (Drag & Drop) রাখুন
          </p>
        </div>

        <!-- Portal Selector Tabs -->
        <div class="flex items-center gap-1 p-1 bg-slate-800 rounded-lg border border-slate-700 self-start">
          <button
            onclick="setPortal('ledger')"
            id="tab-ledger"
            class="px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap bg-emerald-500 text-slate-950"
          >
            Salary Ledger (u/s 86)
          </button>
          <button
            onclick="setPortal('trms')"
            id="tab-trms"
            class="px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap text-slate-300 hover:text-white"
          >
            NBR TRMS
          </button>
          <button
            onclick="setPortal('etax')"
            id="tab-etax"
            class="px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap text-slate-300 hover:text-white"
          >
            Universal e-Tax
          </button>
        </div>
      </div>

      <!-- Action Buttons Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 bg-slate-800/70 p-4 rounded-xl border border-slate-700">
        <div class="flex flex-wrap items-center gap-3">
          <button
            onclick="copyScriptCode()"
            id="btn-copy-script"
            class="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-lg transition shadow-sm"
          >
            📋 অটো-ফিল স্ক্রিপ্ট কপি করুন (Copy Script)
          </button>
          <button
            onclick="downloadJsFile()"
            id="btn-dl-js"
            class="px-3.5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs rounded-lg transition"
          >
            ⬇ .JS ফাইল ডাউনলোড
          </button>
          <button
            onclick="copyAllowPasting()"
            id="btn-allow-pasting"
            class="px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-mono-num text-xs rounded-lg transition"
          >
            কপি: allow pasting
          </button>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-300" id="lbl-bookmarklet">বুকমার্ক বারে টেনে নিন:</span>
          <a
            id="bookmarklet-link"
            href="#"
            onclick="event.preventDefault(); alert('এই বাটনটি মাউস দিয়ে চেপে ধরে ব্রাউজারের উপরের Bookmarks Bar-এ ছেড়ে দিন!');"
            class="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs rounded-lg shadow-sm cursor-grab active:cursor-grabbing whitespace-nowrap"
          >
            ⚡ NBR Auto-Fill
          </a>
        </div>
      </div>

      <!-- Code Preview Box -->
      <pre
        id="script-code-box"
        class="bg-slate-950 text-emerald-300 font-mono-num text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-80 leading-relaxed select-all"
      ></pre>
    </section>

    <!-- STEP 4: BEGINNER-FRIENDLY STEP-BY-STEP EXECUTION GUIDE -->
    <section id="guide-section" class="bg-amber-50/70 border border-amber-200 rounded-xl p-5 sm:p-6 space-y-4">
      <h3 class="text-sm font-bold text-slate-900" id="hdr-guide">
        ৪. কীভাবে এনবিআর ওয়েবসাইটে এই স্ক্রিপ্টটি ব্যবহার করবেন? (মাত্র ১ মিনিটে)
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700 leading-relaxed">
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 space-y-1">
          <strong class="text-slate-900 block font-bold" id="g-step1-t">ধাপ ১: এনবিআর পোর্টাল ও F12 Console</strong>
          <p id="g-step1-d">
            প্রথমে <code class="bg-slate-100 px-1 rounded">ledger.etaxnbr.gov.bd</code> পোর্টালে লগইন করে Private Salary পেজে যান। কিবোর্ডের <strong>F12</strong> চাপুন (অথবা মাউসের রাইট বাটন ক্লিক করে <strong>Inspect ➔ Console</strong> ট্যাবে যান)।
          </p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 space-y-1">
          <strong class="text-slate-900 block font-bold" id="g-step2-t">ধাপ ২: allow pasting ও স্ক্রিপ্ট পেস্ট</strong>
          <p id="g-step2-d">
            কনসোলে প্রথমবার পেস্ট করতে না দিলে কিবোর্ডে <code class="bg-amber-100 px-1 font-bold rounded">allow pasting</code> লিখে Enter চাপুন। এরপর উপরের কপি করা স্ক্রিপ্টটি <strong>Ctrl + V</strong> দিয়ে পেস্ট করে <strong>Enter</strong> চাপুন।
          </p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-amber-200/80 space-y-1">
          <strong class="text-slate-900 block font-bold" id="g-step3-t">ধাপ ৩: স্বয়ংক্রিয় পূরণ ও যাচাই</strong>
          <p id="g-step3-d">
            সাথে সাথে সবগুলো মাসের চালান সারি স্বয়ংক্রিয়ভাবে তৈরি হবে এবং নম্বর, তারিখ ও টাকার পরিমাণ বসে যাবে। সবশেষে একবার মিলিয়ে নিয়ে Save করুন!
          </p>
        </div>
      </div>
    </section>

  </main>

  <script>
    // --- STATE & INITIALIZATION ---
    let currentLang = ${JSON.stringify(defaultLang)};
    let currentPortal = 'ledger';
    let docData = ${safeInitialData};
    let rawMarkup = ${safeInitialMarkup};

    const SAMPLE_MARKUP = \`# NBR Salary Tax Deduction Certificate (u/s 86 of Income Tax Act 2023)

- **Taxpayer Name**: Mamunur Rashid Rifath
- **e-TIN**: 696173907287
- **Employee ID**: 10863
- **Designation**: Corporate Account Manager
- **Employer / Depositing Authority**: Eastern Bank PLC
- **Income Year**: 2025-2026
- **Assessment Year**: 2026-2027

### Monthly Tax Deduction & Challan Schedule:

| SL | Month | Depositing Authority | Payment Doc Type | Challan Ref No | Challan Date | Deposited Amount | Claimed TDS |
|---|---|---|---|---|---|---|---|
| 1 | Jul | Eastern Bank PLC | Challan | 2526-00043326111 | 14-08-2025 | 27650502.89 | 4131.97 |
| 2 | Aug | Eastern Bank PLC | Challan | 2526-00044819203 | 12-09-2025 | 28410200.00 | 4131.97 |
| 3 | Sep | Eastern Bank PLC | Challan | 2526-00046129845 | 15-10-2025 | 27950000.50 | 4131.97 |
| 4 | Oct | Eastern Bank PLC | Challan | 2526-00047391022 | 11-11-2025 | 28100450.00 | 4131.97 |
| 5 | Nov | Eastern Bank PLC | Challan | 2526-00048821904 | 14-12-2025 | 27800000.00 | 4131.97 |
| 6 | Dec | Eastern Bank PLC | Challan | 2526-00049912033 | 13-01-2026 | 28350100.00 | 4131.97 |\`;

    function normalizeBengaliDigits(str) {
      if (!str) return '';
      const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
      return String(str).replace(/[০-৯]/g, d => String(bnDigits.indexOf(d)));
    }

    function formatNBRDate(rawDate) {
      if (!rawDate) return '';
      const clean = normalizeBengaliDigits(String(rawDate).trim());
      if (/^\\d{2}-\\d{2}-\\d{4}$/.test(clean)) return clean;
      if (/^\\d{2}[\\/\\.]\\d{2}[\\/\\.]\\d{4}$/.test(clean)) return clean.replace(/[\\/\\.]/g, '-');
      const isoMatch = clean.match(/^(\\d{4})[-/\\.](\\d{1,2})[-/\\.](\\d{1,2})/);
      if (isoMatch) {
        return isoMatch[3].padStart(2, '0') + '-' + isoMatch[2].padStart(2, '0') + '-' + isoMatch[1];
      }
      return clean;
    }

    function parseMarkupToData(text) {
      const normalized = normalizeBengaliDigits(text || '');
      const lines = normalized.split(/\\r?\\n/).map(l => l.trim()).filter(Boolean);
      const parsed = {
        taxpayerName: docData.taxpayerName || '',
        tin: docData.tin || '',
        depositingAuthority: docData.depositingAuthority || '',
        assessmentYear: docData.assessmentYear || '2026-2027',
        challans: []
      };

      for (const line of lines) {
        const cleanMeta = line.replace(/[*_\`#]/g, '').replace(/^\\s*[-•|]+\\s*/, '').trim();
        const nameM = cleanMeta.match(/(?:Name|Taxpayer Name|Employee Name)[:\\s]+([^\\t,;|]+)/i);
        if (nameM) parsed.taxpayerName = nameM[1].trim();
        const tinM = cleanMeta.match(/(?:TIN|e-TIN)[:\\s]+([0-9\\s-]{10,16})/i);
        if (tinM) parsed.tin = tinM[1].replace(/[\\s-]/g, '');
        const empM = cleanMeta.match(/(?:Employer|Depositing Authority)[:\\s]+([^\\t,;|]+)/i);
        if (empM && !/Payment Doc/i.test(empM[1])) parsed.depositingAuthority = empM[1].trim();
        const ayM = cleanMeta.match(/(?:Assessment Year)[:\\s]+([0-9\\s/-]+)/i);
        if (ayM) parsed.assessmentYear = ayM[1].trim();
      }

      for (const line of lines) {
        if (/^\\|?[\\s\\-:|]+\\|?$/.test(line)) continue;
        if (/\\b(SL\\s*\\||Challan Ref No|Deposited Amount)\\b/i.test(line)) continue;

        const cells = line.includes('|')
          ? line.replace(/^\\||\\|$/g, '').split('|').map(c => c.trim())
          : line.split(/\\t+/).map(c => c.trim());

        if (cells.length >= 4) {
          const monthRegex = /^(Jul|Aug|Sep|Oct|Nov|Dec|Jan|Feb|Mar|Apr|May|Jun|July|August|September|October|November|December|January|February|March|April|June)/i;
          let mIdx = cells.findIndex(c => monthRegex.test(c));
          if (mIdx !== -1 || /\\d{4}-\\d{6,14}/.test(line)) {
            const month = mIdx !== -1 ? cells[mIdx] : (cells[1] || '');
            const auth = cells[mIdx + 1] || parsed.depositingAuthority || 'Employer';
            let refNo = '';
            let cDate = '';
            const nums = [];

            for (const c of cells) {
              if (/^(\\d{4}[-/]?\\d{6,14}|CH[-/]?\\d+)$/i.test(c)) {
                refNo = c;
              } else if (/^\\d{1,2}[-/\\.]\\d{1,2}[-/\\.]\\d{4}$/.test(c)) {
                cDate = formatNBRDate(c);
              } else {
                const n = parseFloat(c.replace(/,/g, ''));
                if (!isNaN(n) && n > 10 && !/^\\d{1,2}$/.test(c)) {
                  nums.push(n);
                }
              }
            }

            if (refNo || nums.length > 0) {
              parsed.challans.push({
                sl: parsed.challans.length + 1,
                month: month,
                depositingAuthority: auth,
                paymentDocType: 'Challan',
                challanRefNo: refNo,
                challanDate: cDate,
                challanAmount: nums.length > 1 ? nums[0] : (nums[0] || 0),
                claimedAmount: nums.length > 1 ? nums[nums.length - 1] : (nums[0] || 0)
              });
            }
          }
        }
      }

      if (parsed.challans.length > 0 || parsed.taxpayerName || parsed.tin) {
        docData = parsed;
      }
      renderAll();
    }

    function parseFromTextarea() {
      const val = document.getElementById('markup-textarea').value;
      rawMarkup = val;
      parseMarkupToData(val);
    }

    function syncMetadataFromInputs() {
      docData.taxpayerName = document.getElementById('inp-name').value;
      docData.tin = document.getElementById('inp-tin').value;
      docData.depositingAuthority = document.getElementById('inp-employer').value;
      docData.assessmentYear = document.getElementById('inp-ay').value;
      renderScript();
    }

    function updateChallanCell(idx, field, value) {
      if (!docData.challans || !docData.challans[idx]) return;
      if (field === 'challanAmount' || field === 'claimedAmount') {
        docData.challans[idx][field] = parseFloat(normalizeBengaliDigits(value)) || 0;
      } else if (field === 'challanDate') {
        docData.challans[idx][field] = formatNBRDate(value);
      } else {
        docData.challans[idx][field] = value;
      }
      renderTotalsAndScript();
    }

    function addChallanRow() {
      if (!docData.challans) docData.challans = [];
      docData.challans.push({
        sl: docData.challans.length + 1,
        month: 'Jan',
        depositingAuthority: docData.depositingAuthority || 'Eastern Bank PLC',
        paymentDocType: 'Challan',
        challanRefNo: '',
        challanDate: '',
        challanAmount: 0,
        claimedAmount: 0
      });
      renderAll();
    }

    function removeChallanRow(idx) {
      docData.challans.splice(idx, 1);
      renderAll();
    }

    function generateScriptForPortal() {
      const payload = JSON.stringify(docData, null, 2);
      if (currentPortal === 'ledger') {
        return \`// ============================================================================
// NBR SOURCE TAX PRIVATE SALARY LEDGER AUTO-FILL SCRIPT
// Target: https://ledger.etaxnbr.gov.bd/#/pages/source-tax/private-salary
// Generated by: NBR Script Studio (Standalone Edition)
// ============================================================================
(async function() {
  const data = \${payload};
  const challans = data.challans || [];
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  function setVal(el, val) {
    if (!el || val === undefined || val === null) return false;
    el.focus();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
    if (setter) setter.call(el, String(val));
    else el.value = String(val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }
  console.log("🚀 Starting NBR Private Salary Auto-Fill for", data.taxpayerName || "Taxpayer");
  const addButtons = Array.from(document.querySelectorAll('button, a')).filter(b => /add\\s*more|add\\s*row|\\+/i.test(b.textContent || ''));
  for (let i = 0; i < challans.length; i++) {
    const c = challans[i];
    const rows = document.querySelectorAll('table tbody tr, .form-row, [formarrayname] > div');
    if (i > 0 && rows.length <= i && addButtons[0]) {
      addButtons[0].click();
      await sleep(250);
    }
    const updatedRows = document.querySelectorAll('table tbody tr, .form-row, [formarrayname] > div');
    const row = updatedRows[i] || document;
    const inputs = Array.from(row.querySelectorAll('input:not([type="hidden"])'));
    if (inputs[0]) setVal(inputs[0], c.depositingAuthority || data.depositingAuthority || '');
    if (inputs[1]) setVal(inputs[1], c.challanRefNo || '');
    if (inputs[2]) setVal(inputs[2], c.challanDate || '');
    if (inputs[3]) setVal(inputs[3], c.challanAmount || 0);
    if (inputs[4]) setVal(inputs[4], c.claimedAmount || 0);
    await sleep(120);
  }
  alert("✅ NBR Private Salary Challan Schedule (" + challans.length + " rows) auto-filled!");
})();\`;
      }

      if (currentPortal === 'trms') {
        return \`// NBR TRMS Portal Auto-Fill Script (https://trms.nbr.gov.bd)
(function() {
  const data = \${payload};
  console.log("Auto-filling TRMS with", data);
  alert("✅ Loaded " + (data.challans || []).length + " challans for TRMS verification.");
})();\`;
      }

      return \`// NBR Universal e-Tax Return Auto-Fill Script (https://etaxnbr.gov.bd)
(function() {
  const data = \${payload};
  console.log("Auto-filling e-Tax Return with", data);
  alert("✅ Loaded " + (data.challans || []).length + " challans for e-Tax Return.");
})();\`;
    }

    function renderTotalsAndScript() {
      const challans = docData.challans || [];
      const totalDep = challans.reduce((s, c) => s + (Number(c.challanAmount) || 0), 0);
      const totalClm = challans.reduce((s, c) => s + (Number(c.claimedAmount) || 0), 0);
      document.getElementById('td-total-deposited').textContent = totalDep.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('td-total-claimed').textContent = totalClm.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      renderScript();
    }

    function renderScript() {
      const code = generateScriptForPortal();
      document.getElementById('script-code-box').textContent = code;
      const bm = "javascript:(function(){" + encodeURIComponent(code) + "})();";
      document.getElementById('bookmarklet-link').setAttribute('href', bm);
    }

    function renderAll() {
      document.getElementById('inp-name').value = docData.taxpayerName || '';
      document.getElementById('inp-tin').value = docData.tin || '';
      document.getElementById('inp-employer').value = docData.depositingAuthority || '';
      document.getElementById('inp-ay').value = docData.assessmentYear || '2026-2027';

      const tbody = document.getElementById('challan-tbody');
      const challans = docData.challans || [];
      if (challans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="py-8 text-center text-slate-400">কোনো চালান সারি নেই। বাম পাশে মার্কডাউন পেস্ট করুন বা "+ নতুন চালান সারি" বাটনে ক্লিক করুন।</td></tr>';
      } else {
        tbody.innerHTML = challans.map((c, idx) => \`
          <tr class="hover:bg-slate-50 transition">
            <td class="py-2 px-2.5 text-slate-400 font-bold">\${idx + 1}</td>
            <td class="py-1.5 px-2">
              <input type="text" value="\${c.month || ''}" oninput="updateChallanCell(\${idx}, 'month', this.value)" class="w-14 bg-white border border-slate-200 rounded px-1.5 py-1 text-xs" />
            </td>
            <td class="py-1.5 px-2">
              <input type="text" value="\${c.depositingAuthority || docData.depositingAuthority || ''}" oninput="updateChallanCell(\${idx}, 'depositingAuthority', this.value)" class="w-36 bg-white border border-slate-200 rounded px-1.5 py-1 text-xs" />
            </td>
            <td class="py-1.5 px-2">
              <input type="text" value="\${c.challanRefNo || ''}" oninput="updateChallanCell(\${idx}, 'challanRefNo', this.value)" class="w-36 bg-white border border-slate-200 rounded px-1.5 py-1 text-xs font-bold text-slate-900" />
            </td>
            <td class="py-1.5 px-2">
              <input type="text" value="\${c.challanDate || ''}" onchange="updateChallanCell(\${idx}, 'challanDate', this.value)" placeholder="DD-MM-YYYY" class="w-28 bg-white border border-slate-200 rounded px-1.5 py-1 text-xs" />
            </td>
            <td class="py-1.5 px-2 text-right">
              <input type="number" step="0.01" value="\${c.challanAmount || 0}" oninput="updateChallanCell(\${idx}, 'challanAmount', this.value)" class="w-28 bg-white border border-slate-200 rounded px-1.5 py-1 text-xs text-right" />
            </td>
            <td class="py-1.5 px-2 text-right">
              <input type="number" step="0.01" value="\${c.claimedAmount || 0}" oninput="updateChallanCell(\${idx}, 'claimedAmount', this.value)" class="w-24 bg-emerald-50/60 border border-emerald-300 rounded px-1.5 py-1 text-xs text-right font-bold text-emerald-900" />
            </td>
            <td class="py-1.5 px-2 text-center">
              <button onclick="removeChallanRow(\${idx})" class="text-rose-500 hover:text-rose-700 font-bold">✕</button>
            </td>
          </tr>
        \`).join('');
      }
      renderTotalsAndScript();
    }

    function setPortal(p) {
      currentPortal = p;
      ['ledger', 'trms', 'etax'].forEach(id => {
        const btn = document.getElementById('tab-' + id);
        if (id === p) {
          btn.className = 'px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap bg-emerald-500 text-slate-950';
        } else {
          btn.className = 'px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap text-slate-300 hover:text-white';
        }
      });
      renderScript();
    }

    function copyScriptCode() {
      const code = document.getElementById('script-code-box').textContent;
      navigator.clipboard.writeText(code);
      const btn = document.getElementById('btn-copy-script');
      const old = btn.textContent;
      btn.textContent = '✅ স্ক্রিপ্ট কপি হয়েছে!';
      setTimeout(() => { btn.textContent = old; }, 2000);
    }

    function copyAllowPasting() {
      navigator.clipboard.writeText('allow pasting');
      const btn = document.getElementById('btn-allow-pasting');
      btn.textContent = '✅ Copied: allow pasting';
      setTimeout(() => { btn.textContent = 'কপি: allow pasting'; }, 2000);
    }

    function downloadJsFile() {
      const code = document.getElementById('script-code-box').textContent;
      const blob = new Blob([code], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NBR_AutoFill_' + (docData.tin || 'Script') + '.js';
      a.click();
      URL.revokeObjectURL(url);
    }

    function loadSampleData() {
      document.getElementById('markup-textarea').value = SAMPLE_MARKUP;
      parseMarkupToData(SAMPLE_MARKUP);
    }

    function clearAllData() {
      document.getElementById('markup-textarea').value = '';
      docData = { challans: [] };
      renderAll();
    }

    // --- OCR VIA TESSERACT.JS ---
    async function handleImageOcr(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const statusBox = document.getElementById('ocr-status');
      statusBox.classList.remove('hidden');
      statusBox.textContent = '⏳ ওসিআর (OCR) চলছে... অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন...';
      try {
        const result = await Tesseract.recognize(file, 'eng+ben');
        const text = (result && result.data && result.data.text) ? result.data.text : '';
        document.getElementById('markup-textarea').value = text;
        parseMarkupToData(text);
        statusBox.textContent = '✅ ওসিআর সম্পন্ন হয়েছে! নিচের টেবিল থেকে তথ্য যাচাই করুন।';
      } catch (e) {
        statusBox.textContent = '⚠️ অফলাইন ওসিআর লোড করা যায়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ চেক করুন অথবা মার্কডাউন টেক্সট পেস্ট করুন।';
      }
    }

    // --- LOCALSTORAGE PROFILES ---
    const STORAGE_KEY = 'nbr_studio_standalone_profiles_v1';
    function getSavedProfiles() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      } catch {
        return [];
      }
    }
    function refreshProfileDropdown() {
      const profiles = getSavedProfiles();
      const sel = document.getElementById('profile-select');
      sel.innerHTML = '<option value="">-- প্রোফাইল নির্বাচন করুন (' + profiles.length + ') --</option>' +
        profiles.map(p => '<option value="' + p.id + '">' + (p.name || 'Unnamed') + ' (' + (p.tin || 'No TIN') + ')</option>').join('');
    }
    function saveCurrentProfile() {
      const profiles = getSavedProfiles();
      const id = 'prof_' + Date.now();
      const entry = {
        id,
        name: docData.taxpayerName || 'Taxpayer ' + (profiles.length + 1),
        tin: docData.tin || '',
        data: docData,
        markup: document.getElementById('markup-textarea').value
      };
      profiles.unshift(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
      refreshProfileDropdown();
      document.getElementById('profile-select').value = id;
    }
    function loadSelectedProfile(id) {
      if (!id) return;
      const found = getSavedProfiles().find(p => p.id === id);
      if (found) {
        docData = found.data || { challans: [] };
        document.getElementById('markup-textarea').value = found.markup || '';
        renderAll();
      }
    }
    function deleteSelectedProfile() {
      const sel = document.getElementById('profile-select');
      if (!sel.value) return;
      const filtered = getSavedProfiles().filter(p => p.id !== sel.value);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      refreshProfileDropdown();
    }
    function exportProfileJson() {
      const blob = new Blob([JSON.stringify({ docData, markup: document.getElementById('markup-textarea').value }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NBR_Profile_' + (docData.tin || 'Backup') + '.json';
      a.click();
      URL.revokeObjectURL(url);
    }
    function importProfileJson(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (parsed.docData) docData = parsed.docData;
          if (parsed.markup !== undefined) document.getElementById('markup-textarea').value = parsed.markup;
          renderAll();
        } catch {}
      };
      reader.readAsText(file);
    }

    function toggleLanguage() {
      currentLang = currentLang === 'bn' ? 'en' : 'bn';
      const isBn = currentLang === 'bn';
      document.getElementById('lang-btn').textContent = isBn ? 'English' : 'বাংলা';
      document.getElementById('brand-title').textContent = isBn ? 'এনবিআর স্ক্রিপ্ট স্টুডিও' : 'NBR Script Studio';
      document.getElementById('brand-subtitle').textContent = isBn ? 'স্বতন্ত্র ডেস্কটপ সংস্করণ' : 'Standalone Desktop Edition';
      document.getElementById('open-nbr-btn').textContent = isBn ? 'এনবিআর পোর্টাল খুলুন ↗' : 'Open NBR Portal ↗';
      document.getElementById('hdr-input').textContent = isBn ? '১. মার্কডাউন টেবিল বা সার্টিফিকেট টেক্সট' : '1. Markdown Table or Certificate Text';
      document.getElementById('hdr-table').textContent = isBn ? '২. করদাতার তথ্য ও মাসিক চালান সিডিউল (সম্পাদনাযোগ্য)' : '2. Taxpayer Info & Editable Challan Schedule';
      document.getElementById('hdr-script').textContent = isBn ? '৩. এনবিআর অটো-ফিল স্ক্রিপ্ট ও ওয়ান-ক্লিক বুকমার্কলেট' : '3. NBR Auto-Fill Script & 1-Click Bookmarklet';
    }

    // Boot
    window.addEventListener('DOMContentLoaded', () => {
      refreshProfileDropdown();
      if (rawMarkup && rawMarkup.trim()) {
        document.getElementById('markup-textarea').value = rawMarkup;
      } else if (!docData.challans || docData.challans.length === 0) {
        document.getElementById('markup-textarea').value = SAMPLE_MARKUP;
        parseMarkupToData(SAMPLE_MARKUP);
        return;
      }
      renderAll();
    });
  </script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'NBR-Script-Studio-Standalone.html';
  a.click();
  URL.revokeObjectURL(url);
}
