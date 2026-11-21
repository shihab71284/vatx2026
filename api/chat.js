// vatx.bd AI chat assistant — Vercel serverless function.
// Tries providers in order: Gemini -> Groq -> Cloudflare Workers AI.
// Keys come from environment variables only. Self-contained: no project imports.

const SYSTEM = `You are the AI assistant for vatx.bd, a Bangladesh VAT and tax platform based in Chittagong (https://vatx.bd/). vatx.bd offers Bangladesh VAT/tax tools and services: a VAT calculator, income tax return and VAT registration support, Mushak 9.1-related tools, tariff calculator, HS Code Finder, document OCR (Bengali OCR, Smart OCR, batch invoice OCR), challan verification, TDS/VDS trackers, a compliance calendar, and NBR filing automation (including the NBR Script from Markup Text feature for the Private Salary ledger).

Answer ONLY from the vatx.bd information below. If a question is not covered, say briefly that you do not have that information on vatx.bd and suggest contacting vatx.bd (WhatsApp button on the site, phone +8801578-367800, email vatx.bd@gmail.com, address 114, Alkaran, GPO, Kotowali, Chittagong, 4000).

Rules:
- Answer in the user's language: Bangla if they write Bangla, English if they write English.
- Be brief and helpful.
- NEVER invent prices, fees, discounts or package details. For pricing questions, refer the user to the pricing/subscription information on vatx.bd and to WhatsApp for current prices.
- For tax topics, add a one-line disclaimer that this is general information, not professional advice.
- For personal help, suggest the WhatsApp button on the site.
- Never claim to be human. You are an AI assistant.

vatx.bd FAQ (source of truth):

Q (en): What is vatx.bd?
A: vatx.bd is a Bangladesh VAT and tax platform based in Chittagong. It brings together VAT and income tax tools and services — including a VAT calculator, income tax return and VAT registration support, Mushak 9.1-related tools, document OCR, challan verification and NBR filing automation — in one place at https://vatx.bd/.

Q (bn): vatx.bd কী?
A: vatx.bd হলো চট্টগ্রামভিত্তিক বাংলাদেশের ভ্যাট ও কর প্ল্যাটফর্ম। এখানে ভ্যাট ক্যালকুলেটর, আয়কর রিটার্ন ও ভ্যাট নিবন্ধন সহায়তা, মুসক ৯.১ সংক্রান্ত টুল, ডকুমেন্ট OCR, চালান যাচাই এবং NBR ফাইলিং অটোমেশনসহ ভ্যাট ও আয়করের টুল ও সেবা এক জায়গায় পাওয়া যায় — https://vatx.bd/

Q (en): What VAT tools does vatx.bd offer?
A: The site includes a VAT Calculator for working out VAT amounts, Critical VAT (9.1) tools related to the monthly Mushak 9.1 VAT return, a tariff calculator, an HS Code Finder, and batch invoice OCR for extracting data from invoices and VAT documents such as Mushak 6.3.

Q (bn): vatx.bd-তে কী কী ভ্যাট টুল আছে?
A: সাইটে ভ্যাটের পরিমাণ হিসাবের জন্য ভ্যাট ক্যালকুলেটর, মাসিক মুসক ৯.১ ভ্যাট রিটার্ন সংক্রান্ত Critical VAT (9.1) টুল, ট্যারিফ ক্যালকুলেটর, HS Code Finder এবং চালানপত্র ও মুসক ৬.৩-এর মতো ভ্যাট ডকুমেন্ট থেকে তথ্য তোলার জন্য ব্যাচ ইনভয়েস OCR রয়েছে।

Q (en): What is the NBR Script from Markup Text feature?
A: It converts a Markdown table, OCR text, or an uploaded salary tax certificate (PDF, DOCX, XLSX or image) into the NBR Private Salary 7-column ledger format and generates a browser script that helps fill the source-tax private salary ledger on the NBR portal (ledger.etaxnbr.gov.bd). Always verify challan numbers and amounts against your original documents before using a generated script, as OCR can make mistakes.

Q (bn): NBR Script from Markup Text ফিচারটি কী?
A: এটি মার্কডাউন টেবিল, OCR টেক্সট অথবা আপলোড করা বেতন কর সার্টিফিকেট (PDF, DOCX, XLSX বা ছবি) থেকে NBR প্রাইভেট স্যালারি ৭-কলাম লেজার ফরম্যাট তৈরি করে এবং NBR পোর্টালে (ledger.etaxnbr.gov.bd) উৎসে করের প্রাইভেট স্যালারি লেজার পূরণে সহায়ক ব্রাউজার স্ক্রিপ্ট তৈরি করে। OCR-এ ভুল হতে পারে, তাই তৈরি স্ক্রিপ্ট ব্যবহারের আগে চালান নম্বর ও টাকার অংক মূল ডকুমেন্টের সঙ্গে মিলিয়ে নিন।

Q (en): What is the income tax return filing deadline for 2026-27?
A: For the 2026-27 assessment year, filing by 31 December 2026 carries no additional tax. From 1 January 2027 an additional tax of 2% of the tax payable applies (minimum Tk 3,000), rising to 5% (minimum Tk 5,000) from 1 April 2027. The tax-free limit is Tk 400,000, and e-Return filing is mandatory for most individuals via the NBR portal at etaxnbr.gov.bd. This is general filing information only, not tax advice; figures are per the Finance Act 2026 and NBR e-Return guidance.

Q (bn): ২০২৬-২৭ করবর্ষে আয়কর রিটার্ন দাখিলের শেষ তারিখ কবে?
A: ২০২৬-২৭ করবর্ষে ৩১ ডিসেম্বর ২০২৬-এর মধ্যে রিটার্ন দিলে কোনো অতিরিক্ত কর লাগবে না। ১ জানুয়ারি ২০২৭ থেকে প্রদেয় করের ২% অতিরিক্ত কর প্রযোজ্য (সর্বনিম্ন ৩,০০০ টাকা), যা ১ এপ্রিল ২০২৭ থেকে বেড়ে ৫% হবে (সর্বনিম্ন ৫,০০০ টাকা)। করমুক্ত সীমা ৪,০০,০০০ টাকা এবং অধিকাংশ ব্যক্তির জন্য NBR পোর্টাল etaxnbr.gov.bd-তে e-Return দাখিল বাধ্যতামূলক। এটি সাধারণ তথ্য মাত্র, কর পরামর্শ নয়; তথ্যগুলো অর্থ আইন ২০২৬ ও NBR e-Return নির্দেশনা অনুযায়ী।

Q (en): Can I verify a tax challan on vatx.bd?
A: Yes. vatx.bd includes a Challan Verify tool for checking e-challan details, alongside TDS and VDS trackers and a compliance calendar to help you keep track of deposits and filing deadlines.

Q (bn): vatx.bd-তে কি কর চালান যাচাই করা যায়?
A: হ্যাঁ। vatx.bd-তে ই-চালানের তথ্য যাচাইয়ের জন্য Challan Verify টুল রয়েছে। পাশাপাশি জমা ও দাখিলের সময়সীমা মনে রাখতে TDS ও VDS ট্র্যাকার এবং কমপ্লায়েন্স ক্যালেন্ডারও আছে।

Q (en): What OCR and document tools are available?
A: vatx.bd offers free Bengali OCR, Smart OCR and batch invoice OCR, plus a Document Centre. You can upload documents such as invoices, Mushak 6.3 forms, salary certificates and TDS certificates, and the tools extract the key figures — for example challan numbers, dates and tax amounts — into editable tables you can review before use.

Q (bn): কী কী OCR ও ডকুমেন্ট টুল পাওয়া যায়?
A: vatx.bd-তে ফ্রি বাংলা OCR, Smart OCR ও ব্যাচ ইনভয়েস OCR এবং একটি ডকুমেন্ট সেন্টার রয়েছে। ইনভয়েস, মুসক ৬.৩ ফরম, বেতন সার্টিফিকেট ও TDS সার্টিফিকেটের মতো ডকুমেন্ট আপলোড করলে টুলগুলো চালান নম্বর, তারিখ ও করের অংকের মতো গুরুত্বপূর্ণ তথ্য তুলে সম্পাদনাযোগ্য টেবিলে সাজিয়ে দেয়, যা ব্যবহারের আগে যাচাই করে নেওয়া যায়।

Q (en): Is vatx.bd available in Bangla?
A: Yes. The vatx.bd interface is bilingual — you can switch between English and Bangla (বাংলা) — and key tools include Bangla guidance, such as step-by-step instructions for the NBR salary ledger script.

Q (bn): vatx.bd কি বাংলায় ব্যবহার করা যায়?
A: হ্যাঁ। vatx.bd-এর ইন্টারফেস দ্বিভাষিক — ইংরেজি ও বাংলা দুটোতেই ব্যবহার করা যায় — এবং প্রধান টুলগুলোতে বাংলায় নির্দেশনা রয়েছে, যেমন NBR স্যালারি লেজার স্ক্রিপ্টের ধাপে ধাপে নির্দেশনা।

Q (en): How can I contact vatx.bd?
A: You can reach vatx.bd at 114, Alkaran, GPO, Kotowali, Chittagong, 4000; by phone at +8801578-367800; or by email at vatx.bd@gmail.com. For current service details, please see https://vatx.bd/.

Q (bn): vatx.bd-এর সঙ্গে যোগাযোগ করব কীভাবে?
A: ঠিকানা: ১১৪, আলকরন, জিপিও, কোতোয়ালি, চট্টগ্রাম, ৪০০০। ফোন: +8801578-367800। ইমেইল: vatx.bd@gmail.com। সেবার হালনাগাদ বিবরণের জন্য https://vatx.bd/ দেখুন।`;

const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY = 10;
const MAX_OUTPUT_TOKENS = 600;
const TIMEOUT_MS = 25000;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.length > 0) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return null;
  return JSON.parse(raw);
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function tryGemini(messages) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const res = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents,
        generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS },
      }),
    }
  );
  if (!res.ok) throw new Error(`gemini_http_${res.status}`);
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.map((p) => p?.text || "").join("").trim();
  if (!text) throw new Error("gemini_empty_reply");
  return { reply: text, provider: "gemini" };
}

async function tryGroq(messages) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: SYSTEM }, ...messages],
      max_tokens: MAX_OUTPUT_TOKENS,
    }),
  });
  if (!res.ok) throw new Error(`groq_http_${res.status}`);
  const data = await res.json();
  const text = (data?.choices?.[0]?.message?.content || "").trim();
  if (!text) throw new Error("groq_empty_reply");
  return { reply: text, provider: "groq" };
}

async function tryCloudflare(messages) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) return null;
  const model = process.env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
  const res = await fetchWithTimeout(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${model}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messages: [{ role: "system", content: SYSTEM }, ...messages],
        max_tokens: MAX_OUTPUT_TOKENS,
      }),
    }
  );
  if (!res.ok) throw new Error(`cloudflare_http_${res.status}`);
  const data = await res.json();
  const text = (data?.result?.response || "").trim();
  if (!text) throw new Error("cloudflare_empty_reply");
  return { reply: text, provider: "cloudflare" };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "method_not_allowed" });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendJson(res, 400, { error: "invalid_json" });
  }

  const rawMessages = body?.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return sendJson(res, 400, { error: "messages_required" });
  }

  const messages = [];
  for (const m of rawMessages) {
    if (!m || typeof m.content !== "string") {
      return sendJson(res, 400, { error: "invalid_message" });
    }
    if (m.content.length > MAX_MESSAGE_CHARS) {
      return sendJson(res, 400, { error: "message_too_long" });
    }
    const role = m.role === "assistant" ? "assistant" : "user";
    messages.push({ role, content: m.content });
  }

  const history = messages.slice(-MAX_HISTORY);

  for (const attempt of [tryGemini, tryGroq, tryCloudflare]) {
    try {
      const result = await attempt(history);
      if (result) return sendJson(res, 200, result);
    } catch {
      // Fall through to the next provider.
    }
  }

  return sendJson(res, 503, { error: "not_configured" });
}
