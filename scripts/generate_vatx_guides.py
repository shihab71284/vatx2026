"""Generate static SEO guide pages, legal pages, and sitemap.xml for VATX.BD."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
GA4_ID = "G-M5NGB5BX67"

GUIDES = [
    {
        "slug": "vat-rate-bangladesh-2026",
        "title": "বাংলাদেশে ভ্যাট (VAT) হার ২০২৬: ১৫%, ১০%, ৭.৫% ও ৫% পণ্যের তালিকা",
        "desc": "বাংলাদেশ ভ্যাট ও এসডি আইন অনুযায়ী আদর্শ ১৫% ভ্যাট হার এবং সংকুচিত ৫%, ৭.৫% ও ১০% ভ্যাট হারের প্রয়োগ ও হিসাব।",
        "faq_q": "বাংলাদেশে স্ট্যান্ডার্ড ভ্যাট হার কত শতাংশ?",
        "faq_a": "বাংলাদেশে স্ট্যান্ডার্ড ভ্যাট হার ১৫%। তবে নির্দিষ্ট কিছু সেবা ও পণ্যের ক্ষেত্রে ৫%, ৭.৫% এবং ১০% সংকুচিত ভ্যাট হার প্রযোজ্য হয়, যেখানে সাধারণত ইনপুট ভ্যাট ক্রেডিট নেওয়া যায় না।",
        "points": [
            "স্ট্যান্ডার্ড ১৫% ভ্যাট হারে নিবন্ধিত প্রতিষ্ঠান ক্রয় পর্যায়ে পরিশোধিত ইনপুট ভ্যাট রেয়াত (Rebate) নিতে পারে।",
            "সংকুচিত হার (৫%, ৭.৫%, ১০%) মূলত রেস্তোরাঁ, ই-কমার্স, নির্মাণ সংস্থা বা নির্দিষ্ট খুচরা ব্যবসায় প্রযোজ্য।",
            "রপ্তানিমুখী পণ্য ও সেবা শূন্য-হারে (০% Zero-Rated) ভ্যাটের আওতায় পড়ে এবং ইনপুট কর ফেরতযোগ্য।"
        ],
    },
    {
        "slug": "mushak-6-3-tax-invoice",
        "title": "মূসক ৬.৩ (Mushak 6.3) কর চালানপত্র ইস্যু ও ইনপুট ভ্যাট ক্রেডিট নিয়ম",
        "desc": "Mushak 6.3 ট্যাক্স ইনভয়েস কীভাবে তৈরি করবেন, কী কী তথ্য বাধ্যতামূলক এবং ইনপুট ক্রেডিট বাতিল হওয়া এড়ানোর উপায়।",
        "faq_q": "মূসক ৬.৩ চালান ছাড়া কি ইনপুট ভ্যাট রেয়াত পাওয়া যায়?",
        "faq_a": "না। বৈধ মূসক ৬.৩ চালানপত্র ছাড়া কোনো নিবন্ধিত প্রতিষ্ঠান ক্রয় পর্যায়ের ইনপুট ভ্যাট ক্রেডিট বা রেয়াত দাবি করতে পারে না।",
        "points": [
            "চালানপত্রে বিক্রেতা ও ক্রেতার নাম, ঠিকানা, ১৩-ডিজিটের BIN নম্বর এবং সরবরাহের তারিখ স্পষ্টভাবে থাকতে হবে।",
            "৫ লক্ষ টাকার বেশি সরবরাহের ক্ষেত্রে ব্যাংকিং চ্যানেলে লেনদেন প্রমাণিত না হলে ইনপুট ক্রেডিট বাতিল হতে পারে।",
            "সরবরাহের তারিখ থেকে ৪টি কর মেয়াদের মধ্যে মূসক ৯.১ রিটার্নে ইনপুট ক্রেডিট দাবি করতে হয়।"
        ],
    },
    {
        "slug": "mushak-9-1-monthly-return",
        "title": "মূসক ৯.১ (Mushak 9.1) মাসিক ভ্যাট রিটার্ন দাখিলের শেষ তারিখ ও জরিমানা",
        "desc": "প্রতি মাসের ১৫ তারিখের মধ্যে মূসক ৯.১ অনলাইন ভ্যাট রিটার্ন জমা দেওয়ার নিয়ম, জিরো রিটার্ন এবং বিলম্ব জরিমানা।",
        "faq_q": "মাসিক ভ্যাট রিটার্ন (মূসক ৯.১) জমা দেওয়ার শেষ সময় কখন?",
        "faq_a": "প্রতিটি কর মেয়াদ শেষ হওয়ার পরবর্তী মাসের ১৫ তারিখের মধ্যে অনলাইনে মূসক ৯.১ রিটার্ন দাখিল করতে হয়।",
        "points": [
            "কোনো মাসে ক্রয়-বিক্রয় না থাকলেও নির্ধারিত সময়ের মধ্যে শূন্য (Nil) মূসক ৯.১ রিটার্ন দাখিল করা বাধ্যতামূলক।",
            "সময়মতো রিটার্ন দাখিল না করলে ১০,০০০ টাকা অর্থদণ্ড এবং বকেয়া ভ্যাটের ওপর মাসিক ১% হারে সুদ আরোপ হতে পারে।",
            "VATX.BD ক্যালকুলেটরের মাধ্যমে আউটপুট ভ্যাট, ইনপুট ভ্যাট ও সমন্বয়যোগ্য ভিডিএস সহজেই হিসাব করা যায়।"
        ],
    },
    {
        "slug": "vds-vat-deduction-at-source",
        "title": "উৎসে ভ্যাট কর্তন (VDS) হার ও মূসক ৬.৬ সনদ ইস্যু করার নিয়ম ২০২৬",
        "desc": "কোন কোন সেবার বিলের ওপর ১৫%, ১০% বা ৭.৫% উৎসে ভ্যাট (VDS) কাটতে হয় এবং মূসক ৬.৬ সার্টিফিকেট প্রদানের নিয়ম।",
        "faq_q": "উৎসে ভ্যাট (VDS) কাটার পর কত দিনের মধ্যে মূসক ৬.৬ দিতে হয়?",
        "faq_a": "উৎসে কর্তিত ভ্যাট সরকারি কোষাগারে এ-চালানের মাধ্যমে জমা দেওয়ার ৩ কার্যদিবসের মধ্যে সরবরাহকারীকে মূসক ৬.৬ সনদ প্রদান করতে হয়।",
        "points": [
            "সরকারি, আধা-সরকারি, ব্যাংক, এনজিও এবং নির্দিষ্ট লিমিটেড কোম্পানি উৎস কর্তনকারী সত্তা হিসেবে কাজ করে।",
            "ভ্যাট অব্যাহতিপ্রাপ্ত পণ্য ও ১৫% ভ্যাটযুক্ত বৈধ মূসক ৬.৩ চালানের কিছু ক্ষেত্রে VDS প্রযোজ্য হয় না (সর্বশেষ এসআরও যাচাইযোগ্য)।"
        ],
    },
    {
        "slug": "salary-tax-tds-2026",
        "title": "বেতন থেকে উৎসে কর কর্তন (Salary TDS) ও মাসিক এ-চালান হিসাব ২০২৬",
        "desc": "আয়কর আইন ২০২৩ অনুযায়ী বেসরকারি ও কর্পোরেট কর্মচারীদের মাসিক বেতন থেকে TDS গণনা এবং এ-চালান জমার পদ্ধতি।",
        "faq_q": "কর্মচারীর মাসিক বেতন থেকে উৎসে কর (TDS) কীভাবে হিসাব করা হয়?",
        "faq_a": "কর্মচারীর বার্ষিক মোট বেতন ও ভাতার এক-তৃতীয়াংশ (বা সর্বোচ্চ ৪.৫ লক্ষ টাকা) বাদ দিয়ে করযোগ্য আয় বের করে, করমুক্ত সীমা ও বিনিয়োগ রেয়াত সমন্বয়ের পর মোট করকে ১২ দিয়ে ভাগ করে মাসিক TDS কর্তন করা হয়।",
        "points": [
            "সকল কর্পোরেট নিয়োগকর্তাকে প্রতি মাসে কর্মচারীর বেতন পরিশোধের সময় আনুপাতিক আয়কর কেটে সরকারি কোষাগারে জমা দিতে হয়।",
            "মাসিক বেতন এ-চালান জমার পর কর্মচারী বছর শেষে প্রদেয় করের সাথে এটি সমন্বয় করতে পারেন।"
        ],
    },
    {
        "slug": "treasury-challan-codes-bd",
        "title": "আয়কর ও ভ্যাট জমা দেওয়ার এ-চালান (A-Challan) ও ট্রেজারি কোড তালিকা",
        "desc": "ঢাকা ও চট্টগ্রাম কর অঞ্চল (Taxes Zone Chittagong) এবং ভ্যাট কমিশনারেটের সঠিক অর্থনৈতিক কোড ও এ-চালান গাইড।",
        "faq_q": "এ-চালান (A-Challan)-এর মাধ্যমে আয়কর ও ভ্যাট কীভাবে জমা দিতে হয়?",
        "faq_a": "বাসায় বসেই acs.gov.bd পোর্টালে কর অঞ্চল ও সার্কেল বা ভ্যাট কমিশনারেট নির্বাচন করে বিকাশ, নগদ বা ব্যাংক একাউন্টের মাধ্যমে এ-চালান পরিশোধ করা যায়।",
        "points": [
            "ভুল কর অঞ্চল বা অর্থনৈতিক কোডে চালান জমা হলে সমন্বয়ে জটিলতা সৃষ্টি হয়—তাই আপনার e-TIN সার্টিফিকেট দেখে সার্কেল নিশ্চিত করুন।",
            "VATX.BD স্যালারি চালান মডিউলে চট্টগ্রাম ও ঢাকার প্রধান কর অঞ্চলসমূহের চালান তথ্য দ্রুত পাওয়া যায়।"
        ],
    },
    {
        "slug": "car-ait-cc-rates-bd",
        "title": "গাড়ির সিসি (CC) অনুযায়ী অগ্রিম আয়কর (AIT) ২০২৬: প্রাইভেট কার ও জিপ",
        "desc": "বাংলাদেশে ব্যক্তিগত গাড়ি ও মাইক্রোবাস ফিটনেস/ট্যাক্স টোকেন নবায়নে ১৫০০cc থেকে ৩৫০০cc পর্যন্ত অগ্রিম আয়কর (AIT) হার।",
        "faq_q": "একাধিক গাড়ি থাকলে অগ্রিম আয়কর (AIT) কত শতাংশ বৃদ্ধি পায়?",
        "faq_a": "একই ব্যক্তির নামে একাধিক মোটরযান নিবন্ধিত থাকলে দ্বিতীয় ও পরবর্তী প্রতিটি গাড়ির ক্ষেত্রে নির্ধারিত অগ্রিম আয়করের ওপর ৫০% অতিরিক্ত হারে কর প্রযোজ্য হয়।",
        "points": [
            "১৫০০ সিসি পর্যন্ত গাড়ির জন্য ২৫,০০০ টাকা এবং ১৫০১–২০০০ সিসির জন্য ৫০,০০০ টাকা AIT নির্ধারিত।",
            "বিআরটিএ (BRTA)-তে পরিশোধিত এই AIT আপনার বার্ষিক আয়কর রিটার্নে ন্যূনতম বা সমন্বয়যোগ্য কর হিসেবে গণ্য হয়।"
        ],
    },
    {
        "slug": "income-tax-slabs-2026-27",
        "title": "বাংলাদেশ ব্যক্তি শ্রেণির আয়কর স্ল্যাব ২০২৬-২৭ (পুরুষ, নারী ও প্রবীণ)",
        "desc": "করমুক্ত আয়ের সীমা ৩,৫০,০০০ টাকা থেকে শুরু করে ৫%, ১০%, ১৫%, ২০% ও ২৫% আয়কর স্ল্যাবের পূর্ণাঙ্গ হিসাব।",
        "faq_q": "২০২৬-২৭ অর্থবছরে নারী ও ৬৫+ বয়সী করদাতাদের করমুক্ত আয়সীমা কত?",
        "faq_a": "সাধারণ করদাতার করমুক্ত আয়সীমা ৩,৫০,০০০ টাকা, তবে নারী ও ৬৫ বছর বা তদূর্ধ্ব প্রবীণ নাগরিকদের জন্য করমুক্ত আয়সীমা ৪,০০,০০০ টাকা।",
        "points": [
            "প্রতিবন্ধী ব্যক্তি করদাতাদের জন্য করমুক্ত আয়সীমা ৪,৭৫,০০০ টাকা এবং গেজেটভুক্ত যুদ্ধাহত মুক্তিযোদ্ধাদের জন্য ৫,০০,০০০ টাকা।",
            "VATX.BD ক্যালকুলেটরে আপনার শ্রেণি নির্বাচন করলে প্রতিটি স্ল্যাব অনুযায়ী করের ব্রেকডাউন তাৎক্ষণিকভাবে দেখা যায়।"
        ],
    },
    {
        "slug": "investment-tax-rebate-rules",
        "title": "ডিপিএস (DPS), সঞ্চয়পত্র ও বিমায় বিনিয়োগ করে কর রেয়াত (Rebate) পাওয়ার নিয়ম",
        "desc": "কত টাকা বিনিয়োগ করলে সর্বোচ্চ কত টাকা আয়কর ছাড় (Rebate) পাওয়া যাবে—সঠিক সূত্র ও উদাহরণ।",
        "faq_q": "ডিপিএস-এ বিনিয়োগের ওপর সর্বোচ্চ কত টাকা কর রেয়াত পাওয়া যায়?",
        "faq_a": "বার্ষিক সর্বোচ্চ ১,২০,০০০ টাকা পর্যন্ত ব্যাংক ডিপিএস বিনিয়োগ কর রেয়াতের জন্য অনুমোদিত বিনিয়োগ হিসেবে গণ্য হয়।",
        "points": [
            "মোট করযোগ্য আয়ের ৩%, প্রকৃত অনুমোদিত বিনিয়োগের ১৫% এবং সর্বোচ্চ ১০ লক্ষ টাকা — এই তিনটির মধ্যে সর্বনিম্নটি কর রেয়াত হিসেবে পাওয়া যায়।"
        ],
    },
    {
        "slug": "bin-vat-registration-guide",
        "title": "অনলাইনে ভ্যাট নিবন্ধন (BIN) করার নিয়ম, প্রয়োজনীয় কাগজপত্র ও টার্নওভার সীমা",
        "desc": "কখন ৩ কোটি বা ৫০ লক্ষ টাকা টার্নওভার সীমা প্রযোজ্য হয় এবং কীভাবে অনলাইনে ১৩-ডিজিটের BIN নম্বর পাবেন।",
        "faq_q": "ভ্যাট নিবন্ধন (BIN) নিতে কত টাকার টার্নওভার হতে হয়?",
        "faq_a": "বার্ষিক টার্নওভার নির্ধারিত ভ্যাট তালিকাভুক্তি বা নিবন্ধন সীমা অতিক্রম করলে এবং আমদানি-রপ্তানি বা নির্দিষ্ট সেবার ক্ষেত্রে বাধ্যতামূলকভাবে ১৩-ডিজিটের BIN নিতে হয়।",
        "points": [
            "নিবন্ধনের জন্য ট্রেড লাইসেন্স, e-TIN, ব্যাংক সলভেন্সি/হিসাব নম্বর এবং মালিক/পরিচালকদের এনআইডি প্রয়োজন হয়।"
        ],
    },
]

LEGAL_PAGES = [
    ("about", "About VATX.BD — Tax, VAT & Salary Challan Advisory", "VATX.BD হলো বাংলাদেশের ভ্যাট ও এসডি আইন ২০১২ এবং আয়কর আইন ২০২৩ অনুযায়ী নির্মিত একটি ডিজিটাল ক্যালকুলেটর ও কর পরামর্শ প্ল্যাটফর্ম। চট্টগ্রাম চেম্বার: ১১৪, আলকরণ, জিপিও, কোতোয়ালি, চট্টগ্রাম-৪০০০।"),
    ("contact", "Contact VATX.BD — Chittagong Tax & VAT Chamber", "ঠিকানা: ১১৪, আলকরণ, জিপিও, কোতোয়ালি, চট্টগ্রাম-৪০০০, বাংলাদেশ। ফোন / হোয়াটসঅ্যাপ: +8801917179881, +8801578367800। ইমেইল: vatx.bd@gmail.com। সময়: শনি-বৃহস্পতি সকাল ৯:০০ - রাত ৮:০০।"),
    ("privacy", "Privacy Policy | VATX.BD", "VATX.BD আপনার ব্যক্তিগত আয় বা টিআইএন তথ্য সার্ভারে সংরক্ষণ করে না। ক্যালকুলেটরগুলো আপনার ব্রাউজারে চলে এবং সাইট পারফরম্যান্স মাপতে Google Analytics 4 (G-M5NGB5BX67) ব্যবহার করা হয়।"),
    ("terms", "Terms & Conditions | VATX.BD", "VATX.BD প্রদত্ত ক্যালকুলেটর ও নির্দেশিকা শিক্ষামূলক ও প্রাথমিক হিসাবের জন্য প্রস্তুত। চূড়ান্ত রিটার্ন দাখিল ও আইনি সিদ্ধান্তের পূর্বে এনবিআর গেজেট ও কর আইনজীবীর পরামর্শ যাচাই করা আবশ্যক।"),
    ("cookies", "Cookie Policy | VATX.BD", "VATX.BD ভাষা পছন্দ মনে রাখতে লোকাল স্টোরেজ এবং ট্রাফিক বিশ্লেষণে Google Analytics 4 (G-M5NGB5BX67) কুকি ব্যবহার করে। প্রথম ভিজিটেই কুকি কনসেন্ট ব্যানার থেকে আপনার সম্মতি নিয়ন্ত্রণ করতে পারবেন।"),
]

TEMPLATE = """<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script async src="https://www.googletagmanager.com/gtag/js?id={ga4}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag("js", new Date());
    gtag("config", "{ga4}");
  </script>
  <title>{title} | VATX.BD</title>
  <meta name="description" content="{desc}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="{canonical}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="VATX.BD" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{canonical}" />
  <meta property="og:image" content="https://vatx.bd/og-image.svg" />
  {jsonld}
  <style>
    *{{box-sizing:border-box;margin:0;padding:0}}
    body{{font-family:'Segoe UI',system-ui,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.75;padding:1.5rem 1rem 4rem}}
    .wrap{{max-width:860px;margin:0 auto}}
    nav{{display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;flex-wrap:wrap;gap:0.75rem}}
    nav a{{color:#059669;text-decoration:none;font-weight:700;font-size:0.95rem}}
    .card{{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:2rem;margin-bottom:1.5rem;box-shadow:0 1px 3px rgba(0,0,0,0.04)}}
    h1{{font-size:clamp(1.5rem,3vw,2.1rem);margin-bottom:0.75rem;color:#0f172a}}
    h2{{font-size:1.2rem;margin:1.35rem 0 0.5rem;color:#065f46}}
    p,li{{color:#334155;margin-bottom:0.6rem}}
    ul{{padding-left:1.3rem}}
    .cta{{display:inline-block;margin-top:1rem;background:#059669;color:#fff;padding:0.7rem 1.25rem;border-radius:10px;text-decoration:none;font-weight:700;font-size:0.95rem}}
    footer{{margin-top:2.5rem;text-align:center;color:#64748b;font-size:0.88rem}}
    footer a{{color:#059669;text-decoration:none;margin:0 0.35rem}}
  </style>
</head>
<body>
  <div class="wrap">
    <nav>
      <a href="https://vatx.bd/">← VATX.BD ক্যালকুলেটর</a>
      <div>
        <a href="https://vatx.bd/guides/">সকল গাইড</a> &middot;
        <a href="https://psr.bd/">PSR.BD</a> &middot;
        <a href="https://vatx.bd/contact/">যোগাযোগ</a>
      </div>
    </nav>
    <article class="card">
      {body}
      <a class="cta" href="https://vatx.bd/#calculator">ফ্রি ভ্যাট ও ট্যাক্স ক্যালকুলেটর ব্যবহার করুন →</a>
    </article>
    <footer>
      <p>VATX.BD · ১১৪, আলকরণ, জিপিও, কোতোয়ালি, চট্টগ্রাম-৪০০০ · +8801917179881</p>
      <p style="margin-top:0.4rem">
        <a href="https://vatx.bd/guides/">Guides</a> |
        <a href="https://vatx.bd/about/">About</a> |
        <a href="https://vatx.bd/contact/">Contact</a> |
        <a href="https://vatx.bd/privacy/">Privacy</a> |
        <a href="https://vatx.bd/terms/">Terms</a> |
        <a href="https://vatx.bd/cookies/">Cookies</a>
      </p>
    </footer>
  </div>
</body>
</html>"""


def write_page(rel_path: str, title: str, desc: str, body: str, jsonld: str = "") -> str:
    out = PUBLIC / rel_path
    out.parent.mkdir(parents=True, exist_ok=True)
    canonical = f"https://vatx.bd/{rel_path.replace('index.html', '')}"
    out.write_text(
        TEMPLATE.format(ga4=GA4_ID, title=title, desc=desc, canonical=canonical, body=body, jsonld=jsonld),
        encoding="utf-8",
    )
    return canonical


def main() -> None:
    urls = ["https://vatx.bd/"]

    # 1. Individual 10 VAT & Tax guides
    guide_links = []
    for g in GUIDES:
        faq_ld = json.dumps({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [{
                "@type": "Question",
                "name": g["faq_q"],
                "acceptedAnswer": {"@type": "Answer", "text": g["faq_a"]},
            }],
        }, ensure_ascii=False)
        jsonld = f'<script type="application/ld+json">{faq_ld}</script>'
        items = "".join(f"<li>{pt}</li>" for pt in g["points"])
        body = (
            f"<h1>{g['title']}</h1>"
            f"<p>{g['desc']}</p>"
            f"<h2>গুরুত্বপূর্ণ বিধান ও হিসাব</h2><ul>{items}</ul>"
            f"<h2>সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)</h2>"
            f"<p><strong>{g['faq_q']}</strong></p><p>{g['faq_a']}</p>"
        )
        url = write_page(f"guides/{g['slug']}/index.html", g["title"], g["desc"], body, jsonld)
        urls.append(url)
        guide_links.append(f'<li><a href="{url}" style="color:#059669;font-weight:600">{g["title"]}</a> — {g["desc"]}</li>')

    # 2. Guides Hub
    hub_body = (
        "<h1>বাংলাদেশ ভ্যাট (VAT), আয়কর ও এ-চালান গাইড ২০২৬</h1>"
        "<p>ভ্যাট ও এসডি আইন ২০১২ এবং আয়কর আইন ২০২৩ অনুযায়ী প্রাত্যহিক হিসাব ও রিটার্ন দাখিলের ১০টি ব্যবহারিক গাইড:</p>"
        f"<ul>{''.join(guide_links)}</ul>"
    )
    urls.append(write_page("guides/index.html", "বাংলাদেশ ভ্যাট ও আয়কর গাইড ২০২৬", "১০টি পূর্ণাঙ্গ ভ্যাট, মূসক ৬.৩, মূসক ৯.১, টিডিএস এবং আয়কর স্ল্যাব গাইড।", hub_body))

    # 3. 5 Legal & Trust pages
    for slug, title, text in LEGAL_PAGES:
        body = f"<h1>{title}</h1><p>{text}</p>"
        urls.append(write_page(f"{slug}/index.html", title, text, body))

    # 4. Update sitemap.xml
    entries = "\n".join(
        f"  <url>\n    <loc>{u}</loc>\n    <lastmod>2026-11-29</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{'1.0' if u == 'https://vatx.bd/' else '0.8'}</priority>\n  </url>"
        for u in urls
    )
    (PUBLIC / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{entries}\n</urlset>\n',
        encoding="utf-8",
    )
    print(f"Generated {len(urls)} URLs for VATX.BD")


if __name__ == "__main__":
    main()
