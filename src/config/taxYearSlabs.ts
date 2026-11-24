export type AssessmentYear = '2026-27' | '2025-26' | '2024-25';

export type TaxpayerCategory =
  | 'general'
  | 'female_senior'
  | 'disabled_third'
  | 'freedom_fighter';

export type MinimumTaxZone = 'dhaka_ctg' | 'other_city' | 'outside_city';

export interface TaxSlabBracket {
  labelBn: string;
  labelEn: string;
  limit: number | null;
  rate: number;
}

export interface TaxYearConfig {
  year: AssessmentYear;
  incomeYear: string;
  labelBn: string;
  labelEn: string;
  incomeYearBn: string;
  incomeYearEn: string;
  actRefBn: string;
  actRefEn: string;
  summaryBn: string;
  summaryEn: string;
  rateSummary: string;
  thresholds: Record<TaxpayerCategory, { amount: number; labelBn: string; labelEn: string }>;
  /** Progressive slabs applied strictly ABOVE the taxpayer's tax-free threshold */
  bracketsAboveThreshold: TaxSlabBracket[];
  minimumTax: Record<MinimumTaxZone, { amount: number; labelBn: string; labelEn: string }>;
  newFilerMinTaxNoteBn?: string;
  newFilerMinTaxNoteEn?: string;
}

export const ASSESSMENT_YEARS: AssessmentYear[] = ['2026-27', '2025-26', '2024-25'];

export const TAX_YEAR_CONFIGS: Record<AssessmentYear, TaxYearConfig> = {
  '2026-27': {
    year: '2026-27',
    incomeYear: '2025-26',
    labelBn: 'করবর্ষ ২০২৬-২৭',
    labelEn: 'AY 2026-27',
    incomeYearBn: 'আয়বর্ষ ২০২৫-২৬',
    incomeYearEn: 'IY 2025-26',
    actRefBn: 'অর্থ আইন ২০২৬ · সংশোধিত আয়কর আইন ২০২৩',
    actRefEn: 'Finance Act 2026 · Revised ITA 2023',
    summaryBn: 'সাধারণ করমুক্ত সীমা ৳৪,০০,০০০; ৫% ধাপ বাতিল করে ৬টি ধাপে (০%–৩০%) কর হিসাব ও ন্যূনতম কর ৳৫,০০০।',
    summaryEn: 'General threshold raised to ৳4,00,000; 5% bracket removed (6 tiers: 0%–30%) and standardized ৳5,000 minimum tax.',
    rateSummary: '0% → 10% → 15% → 20% → 25% → 30%',
    thresholds: {
      general: { amount: 400000, labelBn: 'সাধারণ করদাতা (পুরুষ)', labelEn: 'General Taxpayer' },
      female_senior: { amount: 450000, labelBn: 'নারী / ৬৫+ বয়স্ক নাগরিক', labelEn: 'Female / Senior (65+)' },
      disabled_third: { amount: 525000, labelBn: 'প্রতিবন্ধী / তৃতীয় লিঙ্গ', labelEn: 'Disabled / Third Gender' },
      freedom_fighter: {
        amount: 550000,
        labelBn: 'যুদ্ধাহত মুক্তিযোদ্ধা / জুলাই যোদ্ধা',
        labelEn: 'War-Wounded Freedom / July Fighter'
      }
    },
    bracketsAboveThreshold: [
      { labelBn: '২য় ধাপ (পরবর্তী ৳৩,০০,০০০)', labelEn: '2nd Slab (Next ৳3,00,000)', limit: 300000, rate: 0.10 },
      { labelBn: '৩য় ধাপ (পরবর্তী ৳৪,০০,০০০)', labelEn: '3rd Slab (Next ৳4,00,000)', limit: 400000, rate: 0.15 },
      { labelBn: '৪র্থ ধাপ (পরবর্তী ৳৫,০০,০০০)', labelEn: '4th Slab (Next ৳5,00,000)', limit: 500000, rate: 0.20 },
      { labelBn: '৫ম ধাপ (পরবর্তী ৳২০,০০,০০০)', labelEn: '5th Slab (Next ৳20,00,000)', limit: 2000000, rate: 0.25 },
      { labelBn: '৬ষ্ঠ ধাপ (অবশিষ্ট সকল আয়)', labelEn: '6th Slab (Remaining Income)', limit: null, rate: 0.30 }
    ],
    minimumTax: {
      dhaka_ctg: { amount: 5000, labelBn: 'ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (৳৫,০০০)', labelEn: 'Dhaka & Chattogram City Corp (৳5,000)' },
      other_city: { amount: 5000, labelBn: 'অন্যান্য সিটি কর্পোরেশন (৳৫,০০০)', labelEn: 'Other City Corporations (৳5,000)' },
      outside_city: { amount: 5000, labelBn: 'সিটি কর্পোরেশনের বাইরে / জেলা (৳৫,০০০)', labelEn: 'Outside City Corporation (৳5,000)' }
    },
    newFilerMinTaxNoteBn: 'নতুন করদাতার (প্রথম রিটার্ন) ক্ষেত্রে ন্যূনতম কর ৳১,০০০ প্রযোজ্য হতে পারে।',
    newFilerMinTaxNoteEn: 'First-time new taxpayers may qualify for a reduced ৳1,000 minimum tax floor.'
  },
  '2025-26': {
    year: '2025-26',
    incomeYear: '2024-25',
    labelBn: 'করবর্ষ ২০২৫-২৬',
    labelEn: 'AY 2025-26',
    incomeYearBn: 'আয়বর্ষ ২০২৪-২৫',
    incomeYearEn: 'IY 2024-25',
    actRefBn: 'অর্থ আইন ২০২৪ · আয়কর আইন ২০২৩',
    actRefEn: 'Finance Act 2024 · ITA 2023',
    summaryBn: 'সাধারণ করমুক্ত সীমা ৳৩,৫০,০০০; ৫% ধাপসহ ৭টি প্রগতিশীল ধাপ (০%–৩০%) এবং এলাকাভিত্তিক ন্যূনতম কর।',
    summaryEn: 'General threshold ৳3,50,000; 7 progressive tiers including 5% entry slab up to 30%, with zone-based minimum tax.',
    rateSummary: '0% → 5% → 10% → 15% → 20% → 25% → 30%',
    thresholds: {
      general: { amount: 350000, labelBn: 'সাধারণ করদাতা (পুরুষ)', labelEn: 'General Taxpayer' },
      female_senior: { amount: 400000, labelBn: 'নারী / ৬৫+ বয়স্ক নাগরিক', labelEn: 'Female / Senior (65+)' },
      disabled_third: { amount: 475000, labelBn: 'প্রতিবন্ধী / তৃতীয় লিঙ্গ', labelEn: 'Disabled / Third Gender' },
      freedom_fighter: { amount: 500000, labelBn: 'যুদ্ধাহত মুক্তিযোদ্ধা', labelEn: 'Gazetted Freedom Fighter' }
    },
    bracketsAboveThreshold: [
      { labelBn: '২য় ধাপ (পরবর্তী ৳১,০০,০০০)', labelEn: '2nd Slab (Next ৳1,00,000)', limit: 100000, rate: 0.05 },
      { labelBn: '৩য় ধাপ (পরবর্তী ৳৪,০০,০০০)', labelEn: '3rd Slab (Next ৳4,00,000)', limit: 400000, rate: 0.10 },
      { labelBn: '৪র্থ ধাপ (পরবর্তী ৳৫,০০,০০০)', labelEn: '4th Slab (Next ৳5,00,000)', limit: 500000, rate: 0.15 },
      { labelBn: '৫ম ধাপ (পরবর্তী ৳৫,০০,০০০)', labelEn: '5th Slab (Next ৳5,00,000)', limit: 500000, rate: 0.20 },
      { labelBn: '৬ষ্ঠ ধাপ (পরবর্তী ৳২০,০০,০০০)', labelEn: '6th Slab (Next ৳20,00,000)', limit: 2000000, rate: 0.25 },
      { labelBn: '৭ম ধাপ (অবশিষ্ট সকল আয়)', labelEn: '7th Slab (Remaining Income)', limit: null, rate: 0.30 }
    ],
    minimumTax: {
      dhaka_ctg: { amount: 5000, labelBn: 'ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (৳৫,০০০)', labelEn: 'Dhaka & Chattogram City Corp (৳5,000)' },
      other_city: { amount: 4000, labelBn: 'অন্যান্য সিটি কর্পোরেশন (৳৪,০০০)', labelEn: 'Other City Corporations (৳4,000)' },
      outside_city: { amount: 3000, labelBn: 'সিটি কর্পোরেশনের বাইরে / জেলা (৳৩,০০০)', labelEn: 'Outside City Corporation (৳3,000)' }
    }
  },
  '2024-25': {
    year: '2024-25',
    incomeYear: '2023-24',
    labelBn: 'করবর্ষ ২০২৪-২৫',
    labelEn: 'AY 2024-25',
    incomeYearBn: 'আয়বর্ষ ২০২৩-২৪',
    incomeYearEn: 'IY 2023-24',
    actRefBn: 'অর্থ আইন ২০২৩ · আয়কর আইন ২০২৩',
    actRefEn: 'Finance Act 2023 · ITA 2023',
    summaryBn: 'সাধারণ করমুক্ত সীমা ৳৩,৫০,০০০; ৬টি ধাপ ও সর্বোচ্চ করহার ২৫% এবং এলাকাভিত্তিক ন্যূনতম কর।',
    summaryEn: 'General threshold ৳3,50,000; 6 progressive tiers capped at 25% top rate with zone-based minimum tax.',
    rateSummary: '0% → 5% → 10% → 15% → 20% → 25%',
    thresholds: {
      general: { amount: 350000, labelBn: 'সাধারণ করদাতা (পুরুষ)', labelEn: 'General Taxpayer' },
      female_senior: { amount: 400000, labelBn: 'নারী / ৬৫+ বয়স্ক নাগরিক', labelEn: 'Female / Senior (65+)' },
      disabled_third: { amount: 475000, labelBn: 'প্রতিবন্ধী / তৃতীয় লিঙ্গ', labelEn: 'Disabled / Third Gender' },
      freedom_fighter: { amount: 500000, labelBn: 'যুদ্ধাহত মুক্তিযোদ্ধা', labelEn: 'Gazetted Freedom Fighter' }
    },
    bracketsAboveThreshold: [
      { labelBn: '২য় ধাপ (পরবর্তী ৳১,০০,০০০)', labelEn: '2nd Slab (Next ৳1,00,000)', limit: 100000, rate: 0.05 },
      { labelBn: '৩য় ধাপ (পরবর্তী ৳৩,০০,০০০)', labelEn: '3rd Slab (Next ৳3,00,000)', limit: 300000, rate: 0.10 },
      { labelBn: '৪র্থ ধাপ (পরবর্তী ৳৪,০০,০০০)', labelEn: '4th Slab (Next ৳4,00,000)', limit: 400000, rate: 0.15 },
      { labelBn: '৫ম ধাপ (পরবর্তী ৳৫,০০,০০০)', labelEn: '5th Slab (Next ৳5,00,000)', limit: 500000, rate: 0.20 },
      { labelBn: '৬ষ্ঠ ধাপ (অবশিষ্ট সকল আয়)', labelEn: '6th Slab (Remaining Income)', limit: null, rate: 0.25 }
    ],
    minimumTax: {
      dhaka_ctg: { amount: 5000, labelBn: 'ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (৳৫,০০০)', labelEn: 'Dhaka & Chattogram City Corp (৳5,000)' },
      other_city: { amount: 4000, labelBn: 'অন্যান্য সিটি কর্পোরেশন (৳৪,০০০)', labelEn: 'Other City Corporations (৳4,000)' },
      outside_city: { amount: 3000, labelBn: 'সিটি কর্পোরেশনের বাইরে / জেলা (৳৩,০০০)', labelEn: 'Outside City Corporation (৳3,000)' }
    }
  }
};
