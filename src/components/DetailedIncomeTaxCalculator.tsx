import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Home,
  Store,
  Sprout,
  Landmark,
  Coins,
  Calculator,
  PiggyBank,
  Save,
  Cloud,
  Printer,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronDown,
  FileText
} from 'lucide-react';
import TaxYearSelector from './TaxYearSelector';
import {
  TAX_YEAR_CONFIGS,
  type AssessmentYear,
  type TaxpayerCategory,
  type MinimumTaxZone
} from '../config/taxYearSlabs';

interface DetailedIncomeTaxCalculatorProps {
  onComplete: () => void;
  t: any;
  language?: 'en' | 'bn';
  isGoogleAuthenticated: boolean;
  handleGoogleConnect: () => void;
}

type IncomeHeadTab =
  | 'employment'
  | 'rent'
  | 'business'
  | 'agriculture'
  | 'financial'
  | 'capital_other';

interface SlabRow {
  labelBn: string;
  labelEn: string;
  limit: number | null;
  rate: number;
  taxableSlice: number;
  taxAmount: number;
}

function num(v: string): number {
  const parsed = parseFloat(v);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function fmt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function DetailedIncomeTaxCalculator({
  onComplete,
  t,
  language = 'bn',
  isGoogleAuthenticated,
  handleGoogleConnect
}: DetailedIncomeTaxCalculatorProps) {
  const isBn = language === 'bn';

  // 1. Profile & Assessment Year (Defaults to AY 2026-27)
  const [assessmentYear, setAssessmentYear] = useState<AssessmentYear>('2026-27');
  const yearConfig = TAX_YEAR_CONFIGS[assessmentYear];
  const [category, setCategory] = useState<TaxpayerCategory>('general');
  const [disabledChildrenCount, setDisabledChildrenCount] = useState<number>(0);
  const [minTaxZone, setMinTaxZone] = useState<MinimumTaxZone>('dhaka_ctg');
  const [netWealthCrore, setNetWealthCrore] = useState<string>('');
  const [activeHead, setActiveHead] = useState<IncomeHeadTab>('employment');

  // 2. Head 1: Employment / Salary (ধারা ৩২-৩৪)
  const [basicSalary, setBasicSalary] = useState<string>('600000');
  const [houseRentAllowance, setHouseRentAllowance] = useState<string>('300000');
  const [medicalAllowance, setMedicalAllowance] = useState<string>('60000');
  const [conveyanceAllowance, setConveyanceAllowance] = useState<string>('36000');
  const [festivalBonus, setFestivalBonus] = useState<string>('100000');
  const [otherSalaryAllowances, setOtherSalaryAllowances] = useState<string>('0');
  const [employerPfContribution, setEmployerPfContribution] = useState<string>('0');

  // 3. Head 2: House / Property Rent (ধারা ৩৫-৩৯)
  const [propertyType, setPropertyType] = useState<'residential' | 'commercial'>('residential');
  const [annualRentReceived, setAnnualRentReceived] = useState<string>('0');
  const [vacancyAllowance, setVacancyAllowance] = useState<string>('0');
  const [municipalTax, setMunicipalTax] = useState<string>('0');
  const [landRevenueInsurance, setLandRevenueInsurance] = useState<string>('0');
  const [houseLoanInterest, setHouseLoanInterest] = useState<string>('0');

  // 4. Head 3: Business & Profession (ধারা ৪৫-৫৬)
  const [professionTitle, setProfessionTitle] = useState<string>('business');
  const [businessGrossRevenue, setBusinessGrossRevenue] = useState<string>('0');
  const [businessCogs, setBusinessCogs] = useState<string>('0');
  const [businessOperatingExp, setBusinessOperatingExp] = useState<string>('0');
  const [businessDepreciation, setBusinessDepreciation] = useState<string>('0');
  const [itExportExemptIncome, setItExportExemptIncome] = useState<string>('0');

  // 5. Head 4: Agriculture (ধারা ৪০-৪৪)
  const [agriGrossReceipts, setAgriGrossReceipts] = useState<string>('0');
  const [agriHasBooks, setAgriHasBooks] = useState<boolean>(false);
  const [agriActualCost, setAgriActualCost] = useState<string>('0');
  const [agriOtherCost, setAgriOtherCost] = useState<string>('0');

  // 6. Head 5: Financial Assets (ধারা ৬২-৬৫)
  const [bankInterest, setBankInterest] = useState<string>('0');
  const [sanchaypatraProfit, setSanchaypatraProfit] = useState<string>('0');
  const [cashDividend, setCashDividend] = useState<string>('0');

  // 7. Head 6 & 7: Capital Gains & Other Sources (ধারা ৫৭-৬৯)
  const [capitalGains, setCapitalGains] = useState<string>('0');
  const [otherSourcesIncome, setOtherSourcesIncome] = useState<string>('0');

  // 8. Investment Tax Rebate Inputs (ধারা ৭৮)
  const [invLifeInsurance, setInvLifeInsurance] = useState<string>('0');
  const [invDps, setInvDps] = useState<string>('60000');
  const [invSanchaypatra, setInvSanchaypatra] = useState<string>('0');
  const [invSharesMutualFund, setInvSharesMutualFund] = useState<string>('0');
  const [invProvidentFund, setInvProvidentFund] = useState<string>('0');
  const [invZakatDonation, setInvZakatDonation] = useState<string>('0');
  const [showInvestmentSection, setShowInvestmentSection] = useState<boolean>(true);

  // 9. Advance Tax & TDS Credits
  const [tdsSalary, setTdsSalary] = useState<string>('0');
  const [tdsBankOther, setTdsBankOther] = useState<string>('0');
  const [aitCarAdvance, setAitCarAdvance] = useState<string>('0');

  // Persistence & UI feedback
  const [label, setLabel] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [isSavingToDrive, setIsSavingToDrive] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Quick Realistic Presets by Profession
  const applyPreset = (preset: 'private_job' | 'job_and_rent' | 'doctor_freelancer' | 'mixed_business') => {
    setStatusNotice(null);
    // Reset all first
    setBasicSalary('0'); setHouseRentAllowance('0'); setMedicalAllowance('0'); setConveyanceAllowance('0');
    setFestivalBonus('0'); setOtherSalaryAllowances('0'); setEmployerPfContribution('0');
    setAnnualRentReceived('0'); setVacancyAllowance('0'); setMunicipalTax('0'); setLandRevenueInsurance('0'); setHouseLoanInterest('0');
    setBusinessGrossRevenue('0'); setBusinessCogs('0'); setBusinessOperatingExp('0'); setBusinessDepreciation('0'); setItExportExemptIncome('0');
    setAgriGrossReceipts('0'); setAgriHasBooks(false); setAgriActualCost('0'); setAgriOtherCost('0');
    setBankInterest('0'); setSanchaypatraProfit('0'); setCashDividend('0');
    setCapitalGains('0'); setOtherSourcesIncome('0');
    setInvLifeInsurance('0'); setInvDps('0'); setInvSanchaypatra('0'); setInvSharesMutualFund('0'); setInvProvidentFund('0'); setInvZakatDonation('0');
    setTdsSalary('0'); setTdsBankOther('0'); setAitCarAdvance('0');

    if (preset === 'private_job') {
      setCategory('general');
      setBasicSalary('720000');
      setHouseRentAllowance('360000');
      setMedicalAllowance('72000');
      setConveyanceAllowance('48000');
      setFestivalBonus('120000');
      setEmployerPfContribution('72000');
      setInvDps('120000');
      setInvProvidentFund('144000');
      setTdsSalary('36000');
      setActiveHead('employment');
    } else if (preset === 'job_and_rent') {
      setCategory('general');
      setBasicSalary('600000');
      setHouseRentAllowance('300000');
      setMedicalAllowance('60000');
      setFestivalBonus('100000');
      setPropertyType('residential');
      setAnnualRentReceived('480000');
      setMunicipalTax('18000');
      setHouseLoanInterest('65000');
      setInvDps('120000');
      setInvSanchaypatra('150000');
      setTdsSalary('24000');
      setActiveHead('rent');
    } else if (preset === 'doctor_freelancer') {
      setCategory('general');
      setProfessionTitle('doctor_consultant');
      setBusinessGrossRevenue('2400000');
      setBusinessCogs('250000');
      setBusinessOperatingExp('650000');
      setBusinessDepreciation('80000');
      setBankInterest('45000');
      setInvLifeInsurance('40000');
      setInvDps('120000');
      setInvSanchaypatra('200000');
      setTdsBankOther('4500');
      setAitCarAdvance('25000');
      setActiveHead('business');
    } else if (preset === 'mixed_business') {
      setCategory('female_senior');
      setBusinessGrossRevenue('1800000');
      setBusinessCogs('950000');
      setBusinessOperatingExp('320000');
      setBusinessDepreciation('40000');
      setPropertyType('commercial');
      setAnnualRentReceived('360000');
      setMunicipalTax('14000');
      setAgriGrossReceipts('450000');
      setAgriHasBooks(false);
      setBankInterest('80000');
      setInvDps('120000');
      setInvSanchaypatra('250000');
      setTdsBankOther('8000');
      setActiveHead('business');
    }
  };

  const resetAll = () => {
    setBasicSalary('0'); setHouseRentAllowance('0'); setMedicalAllowance('0'); setConveyanceAllowance('0');
    setFestivalBonus('0'); setOtherSalaryAllowances('0'); setEmployerPfContribution('0');
    setAnnualRentReceived('0'); setVacancyAllowance('0'); setMunicipalTax('0'); setLandRevenueInsurance('0'); setHouseLoanInterest('0');
    setBusinessGrossRevenue('0'); setBusinessCogs('0'); setBusinessOperatingExp('0'); setBusinessDepreciation('0'); setItExportExemptIncome('0');
    setAgriGrossReceipts('0'); setAgriHasBooks(false); setAgriActualCost('0'); setAgriOtherCost('0');
    setBankInterest('0'); setSanchaypatraProfit('0'); setCashDividend('0');
    setCapitalGains('0'); setOtherSourcesIncome('0');
    setInvLifeInsurance('0'); setInvDps('0'); setInvSanchaypatra('0'); setInvSharesMutualFund('0'); setInvProvidentFund('0'); setInvZakatDonation('0');
    setTdsSalary('0'); setTdsBankOther('0'); setAitCarAdvance('0');
    setNetWealthCrore('');
    setStatusNotice(null);
  };

  // Complete Live Step-by-Step Mathematical Engine (ITA 2023 + Finance Act 2024/2025)
  const calc = useMemo(() => {
    // --- Head 1: Employment (ধারা ৩২-৩৪, ৬ষ্ঠ তফসিল অংশ ১ অনুচ্ছেদ ২৭) ---
    const salaryGross =
      num(basicSalary) +
      num(houseRentAllowance) +
      num(medicalAllowance) +
      num(conveyanceAllowance) +
      num(festivalBonus) +
      num(otherSalaryAllowances) +
      num(employerPfContribution);
    const salaryExemptionCap = 450000;
    const salaryOneThird = salaryGross / 3;
    const salaryExemption = salaryGross > 0 ? Math.min(salaryOneThird, salaryExemptionCap) : 0;
    const salaryTaxable = Math.max(0, salaryGross - salaryExemption);

    // --- Head 2: House / Property Rent (ধারা ৩৫-৩৯) ---
    const rentGross = num(annualRentReceived);
    const rentVacancy = Math.min(rentGross, num(vacancyAllowance));
    const rentAnnualValue = Math.max(0, rentGross - rentVacancy);
    const repairRate = propertyType === 'commercial' ? 0.3 : 0.25;
    const rentRepairDeduction = rentAnnualValue * repairRate;
    const rentOtherDeductions = num(municipalTax) + num(landRevenueInsurance) + num(houseLoanInterest);
    const rentTotalDeductions = rentRepairDeduction + rentOtherDeductions;
    const rentTaxable = Math.max(0, rentAnnualValue - rentTotalDeductions);

    // --- Head 3: Business & Profession (ধারা ৪৫-৫৬) ---
    const bizGross = num(businessGrossRevenue);
    const bizTotalExpenses = num(businessCogs) + num(businessOperatingExp) + num(businessDepreciation);
    const bizItExempt = Math.min(Math.max(0, bizGross - bizTotalExpenses), num(itExportExemptIncome));
    const bizTaxable = Math.max(0, bizGross - bizTotalExpenses - bizItExempt);

    // --- Head 4: Agriculture (ধারা ৪০-৪৪) ---
    const agriGross = num(agriGrossReceipts);
    const agriProductionCost = agriHasBooks ? num(agriActualCost) : agriGross * 0.6;
    const agriNetBeforeExemption = Math.max(0, agriGross - agriProductionCost - num(agriOtherCost));
    const hasOnlyAgriculture =
      agriGross > 0 &&
      salaryGross === 0 &&
      rentGross === 0 &&
      bizGross === 0 &&
      num(bankInterest) === 0 &&
      num(sanchaypatraProfit) === 0 &&
      num(cashDividend) === 0 &&
      num(capitalGains) === 0 &&
      num(otherSourcesIncome) === 0;
    const agriSoleExemption = hasOnlyAgriculture ? Math.min(agriNetBeforeExemption, 200000) : 0;
    const agriTaxable = Math.max(0, agriNetBeforeExemption - agriSoleExemption);

    // --- Head 5: Financial Assets (ধারা ৬২-৬৫) ---
    const financialTaxable = num(bankInterest) + num(sanchaypatraProfit) + num(cashDividend);

    // --- Head 6 & 7: Capital Gains & Other Sources (ধারা ৫৭-৬৯) ---
    const capGainTaxable = num(capitalGains);
    const otherTaxable = num(otherSourcesIncome);

    // --- Totals across all 7 Heads ---
    const totalGrossReceipts =
      salaryGross + rentGross + bizGross + agriGross + financialTaxable + capGainTaxable + otherTaxable;
    const totalExemptionsAndDeductions =
      salaryExemption + rentVacancy + rentTotalDeductions + bizTotalExpenses + bizItExempt + agriProductionCost + num(agriOtherCost) + agriSoleExemption;
    const totalTaxableIncome =
      salaryTaxable + rentTaxable + bizTaxable + agriTaxable + financialTaxable + capGainTaxable + otherTaxable;

    // --- Tax-Free Threshold (করমুক্ত আয়সীমা — Dynamic by Assessment Year) ---
    const activeYearConfig = TAX_YEAR_CONFIGS[assessmentYear];
    const baseThreshold = activeYearConfig.thresholds[category].amount;
    const disabledChildBonus = Math.max(0, disabledChildrenCount) * 50000;
    const taxFreeThreshold = baseThreshold + disabledChildBonus;

    // --- Progressive Slabs Calculation (Dynamically updated by Assessment Year) ---
    const slabDefs: { labelBn: string; labelEn: string; limit: number | null; rate: number }[] = [
      {
        labelBn: `১ম ধাপ (করমুক্ত সীমা ${fmt(taxFreeThreshold)} পর্যন্ত)`,
        labelEn: `1st Slab (Up to ${fmt(taxFreeThreshold)} Tax-Free)`,
        limit: taxFreeThreshold,
        rate: 0
      },
      ...activeYearConfig.bracketsAboveThreshold
    ];

    let remaining = totalTaxableIncome;
    const slabs: SlabRow[] = slabDefs.map((s) => {
      if (remaining <= 0) {
        return { ...s, taxableSlice: 0, taxAmount: 0 };
      }
      const slice = s.limit === null ? remaining : Math.min(remaining, s.limit);
      remaining -= slice;
      return {
        ...s,
        taxableSlice: slice,
        taxAmount: slice * s.rate
      };
    });

    const grossTaxBeforeRebate = slabs.reduce((sum, s) => sum + s.taxAmount, 0);

    // --- Investment Tax Rebate u/s 78 (ধারা ৭৮ — ৩টি মানের সর্বনিম্ন) ---
    const dpsAllowed = Math.min(num(invDps), 120000);
    const sanchaypatraAllowed = Math.min(num(invSanchaypatra), 500000);
    const allowableInvestment =
      num(invLifeInsurance) +
      dpsAllowed +
      sanchaypatraAllowed +
      num(invSharesMutualFund) +
      num(invProvidentFund) +
      num(invZakatDonation);

    const rebateOptionA = totalTaxableIncome * 0.03; // 3% of taxable income
    const rebateOptionB = allowableInvestment * 0.15; // 15% of actual eligible investment
    const rebateOptionC = 1000000; // Maximum statutory cap 10 Lakh
    const rawInvestmentRebate =
      totalTaxableIncome > taxFreeThreshold && allowableInvestment > 0
        ? Math.min(rebateOptionA, rebateOptionB, rebateOptionC)
        : 0;
    const appliedInvestmentRebate = Math.min(grossTaxBeforeRebate, rawInvestmentRebate);

    const taxAfterRebate = Math.max(0, grossTaxBeforeRebate - appliedInvestmentRebate);

    // --- Minimum Tax u/s 163 (Dynamic by Assessment Year) ---
    const minTaxRequired =
      totalTaxableIncome > taxFreeThreshold ? activeYearConfig.minimumTax[minTaxZone].amount : 0;
    const minimumTaxApplied = totalTaxableIncome > taxFreeThreshold && taxAfterRebate < minTaxRequired;
    const taxAfterMinCheck = Math.max(taxAfterRebate, minTaxRequired);

    // --- Net Wealth Surcharge (ধারা ১৬৭) ---
    const wealth = num(netWealthCrore);
    let surchargeRate = 0;
    if (wealth > 50) surchargeRate = 0.35;
    else if (wealth > 20) surchargeRate = 0.20;
    else if (wealth > 10) surchargeRate = 0.15;
    else if (wealth > 4) surchargeRate = 0.10;
    const surchargeAmount = taxAfterMinCheck * surchargeRate;

    const totalTaxLiability = taxAfterMinCheck + surchargeAmount;

    // --- TDS & Advance Tax Credits ---
    const totalTdsAitCredits = num(tdsSalary) + num(tdsBankOther) + num(aitCarAdvance);
    const netPayableOrRefund = totalTaxLiability - totalTdsAitCredits;

    const effectiveRate = totalTaxableIncome > 0 ? (totalTaxLiability / totalTaxableIncome) * 100 : 0;
    const monthlyTaxReserve = totalTaxLiability / 12;

    return {
      salaryGross,
      salaryOneThird,
      salaryExemption,
      salaryTaxable,
      rentGross,
      rentVacancy,
      rentAnnualValue,
      repairRate,
      rentRepairDeduction,
      rentOtherDeductions,
      rentTotalDeductions,
      rentTaxable,
      bizGross,
      bizTotalExpenses,
      bizItExempt,
      bizTaxable,
      agriGross,
      agriProductionCost,
      agriSoleExemption,
      agriTaxable,
      financialTaxable,
      capGainTaxable,
      otherTaxable,
      totalGrossReceipts,
      totalExemptionsAndDeductions,
      totalTaxableIncome,
      taxFreeThreshold,
      baseThreshold,
      disabledChildBonus,
      slabs,
      grossTaxBeforeRebate,
      dpsAllowed,
      sanchaypatraAllowed,
      allowableInvestment,
      rebateOptionA,
      rebateOptionB,
      rebateOptionC,
      appliedInvestmentRebate,
      taxAfterRebate,
      minTaxRequired,
      minimumTaxApplied,
      taxAfterMinCheck,
      surchargeRate,
      surchargeAmount,
      totalTaxLiability,
      totalTdsAitCredits,
      netPayableOrRefund,
      effectiveRate,
      monthlyTaxReserve
    };
  }, [
    assessmentYear,
    category,
    disabledChildrenCount,
    minTaxZone,
    netWealthCrore,
    basicSalary,
    houseRentAllowance,
    medicalAllowance,
    conveyanceAllowance,
    festivalBonus,
    otherSalaryAllowances,
    employerPfContribution,
    propertyType,
    annualRentReceived,
    vacancyAllowance,
    municipalTax,
    landRevenueInsurance,
    houseLoanInterest,
    businessGrossRevenue,
    businessCogs,
    businessOperatingExp,
    businessDepreciation,
    itExportExemptIncome,
    agriGrossReceipts,
    agriHasBooks,
    agriActualCost,
    agriOtherCost,
    bankInterest,
    sanchaypatraProfit,
    cashDividend,
    capitalGains,
    otherSourcesIncome,
    invLifeInsurance,
    invDps,
    invSanchaypatra,
    invSharesMutualFund,
    invProvidentFund,
    invZakatDonation,
    tdsSalary,
    tdsBankOther,
    aitCarAdvance
  ]);

  // Save full structured calculation to server SQLite history
  const saveToHistory = async () => {
    setSaving(true);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/tax/income/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxYear: assessmentYear,
          entityType: 'individual',
          totalIncome: calc.totalGrossReceipts,
          businessExpenses: calc.bizTotalExpenses + calc.rentTotalDeductions,
          capitalGains: calc.capGainTaxable,
          rentIncome: calc.rentTaxable,
          interestIncome: num(bankInterest) + num(sanchaypatraProfit),
          dividendIncome: num(cashDividend),
          // Pre-computed exact ITA 2023 figures so history matches the detailed sheet 100%
          computedTaxableIncome: Math.round(calc.totalTaxableIncome),
          computedTaxLiability: Math.round(calc.totalTaxLiability),
          computedEffectiveRate: Number(calc.effectiveRate.toFixed(2)),
          label: label.trim() || `AY ${assessmentYear} (${yearConfig.thresholds[category].labelEn})`
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save calculation');

      if (label.trim() && data.id) {
        await fetch(`/api/history/tax/${data.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label: label.trim() })
        }).catch(() => {});
      }

      onComplete();
      setStatusNotice({
        type: 'success',
        text: isBn
          ? 'বিস্তারিত আয়কর হিসাব সফলভাবে ফাইলিং হিস্ট্রিতে সংরক্ষিত হয়েছে!'
          : 'Detailed tax computation saved to Filing History!'
      });
      setLabel('');
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err.message || (isBn ? 'সংরক্ষণ করতে সমস্যা হয়েছে।' : 'Failed to save calculation.')
      });
    } finally {
      setSaving(false);
    }
  };

  const buildTextReport = () => {
    const lines = [
      `VATX.BD — BANGLADESH INCOME TAX COMPUTATION SHEET (${yearConfig.actRefEn})`,
      `Assessment Year: ${assessmentYear} (${yearConfig.incomeYearEn}) | Category: ${yearConfig.thresholds[category].labelEn}`,
      `Date: ${new Date().toLocaleString()}`,
      `====================================================================`,
      `1. HEAD-WISE TAXABLE INCOME SUMMARY`,
      `   - Employment / Salary (Gross ${fmt(calc.salaryGross)} - Exempt ${fmt(calc.salaryExemption)}): ${fmt(calc.salaryTaxable)}`,
      `   - House / Property Rent (Annual Val ${fmt(calc.rentAnnualValue)} - Deductions ${fmt(calc.rentTotalDeductions)}): ${fmt(calc.rentTaxable)}`,
      `   - Business & Profession (Gross ${fmt(calc.bizGross)} - Exp ${fmt(calc.bizTotalExpenses)}): ${fmt(calc.bizTaxable)}`,
      `   - Agriculture (Gross ${fmt(calc.agriGross)} - Cost ${fmt(calc.agriProductionCost)}): ${fmt(calc.agriTaxable)}`,
      `   - Financial Assets (Bank/Sanchaypatra/Dividend): ${fmt(calc.financialTaxable)}`,
      `   - Capital Gains & Other Sources: ${fmt(calc.capGainTaxable + calc.otherTaxable)}`,
      `   TOTAL TAXABLE INCOME: ${fmt(calc.totalTaxableIncome)}`,
      `--------------------------------------------------------------------`,
      `2. PROGRESSIVE TAX SLABS (AY ${assessmentYear} | Threshold: ${fmt(calc.taxFreeThreshold)})`,
      ...calc.slabs
        .filter((s) => s.taxableSlice > 0)
        .map((s) => `   - ${s.labelEn}: ${fmt(s.taxableSlice)} x ${(s.rate * 100).toFixed(0)}% = ${fmt(s.taxAmount)}`),
      `   GROSS TAX BEFORE REBATE: ${fmt(calc.grossTaxBeforeRebate)}`,
      `--------------------------------------------------------------------`,
      `3. INVESTMENT REBATE (u/s 78)`,
      `   - Allowable Investment: ${fmt(calc.allowableInvestment)}`,
      `   - Min(3% Taxable ${fmt(calc.rebateOptionA)}, 15% Inv ${fmt(calc.rebateOptionB)}, Cap ৳10,00,000) = ${fmt(calc.appliedInvestmentRebate)}`,
      `--------------------------------------------------------------------`,
      `4. FINAL TAX LIABILITY`,
      `   - Tax After Rebate: ${fmt(calc.taxAfterRebate)}`,
      `   - Minimum Tax Zone (${yearConfig.minimumTax[minTaxZone].labelEn}): ${calc.minimumTaxApplied ? fmt(calc.minTaxRequired) + ' (Applied)' : 'Not Triggered'}`,
      `   - Wealth Surcharge (${(calc.surchargeRate * 100).toFixed(0)}%): ${fmt(calc.surchargeAmount)}`,
      `   - TOTAL TAX LIABILITY: ${fmt(calc.totalTaxLiability)} (Effective Rate: ${calc.effectiveRate.toFixed(2)}%)`,
      `   - Less: TDS & AIT Paid: ${fmt(calc.totalTdsAitCredits)}`,
      `   - ${calc.netPayableOrRefund >= 0 ? 'NET TAX PAYABLE' : 'REFUNDABLE / EXCESS PAID'}: ${fmt(Math.abs(calc.netPayableOrRefund))}`,
      `====================================================================`
    ];
    return lines.join('\n');
  };

  const downloadReportTxt = () => {
    const blob = new Blob([buildTextReport()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VATX_Income_Tax_Sheet_AY_${assessmentYear}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const saveToDrive = async () => {
    if (!isGoogleAuthenticated) {
      handleGoogleConnect();
      return;
    }
    setIsSavingToDrive(true);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/drive/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: buildTextReport(),
          fileName: `VATX_Tax_Computation_AY_${assessmentYear}_${Date.now()}.txt`,
          mimeType: 'text/plain'
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Drive upload failed');
      setStatusNotice({
        type: 'success',
        text: isBn ? 'গুগল ড্রাইভে সফলভাবে সেভ হয়েছে!' : 'Saved detailed computation sheet to Google Drive!'
      });
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err.message || (t?.saveFailed || 'Drive upload failed.')
      });
    } finally {
      setIsSavingToDrive(false);
    }
  };

  const headTabs: {
    id: IncomeHeadTab;
    labelBn: string;
    labelEn: string;
    amount: number;
    icon: React.ReactNode;
  }[] = [
    { id: 'employment', labelBn: 'চাকরি / বেতন', labelEn: 'Employment', amount: calc.salaryTaxable, icon: <Briefcase size={14} /> },
    { id: 'rent', labelBn: 'ঘরভাড়া / সম্পত্তি', labelEn: 'House Rent', amount: calc.rentTaxable, icon: <Home size={14} /> },
    { id: 'business', labelBn: 'ব্যবসা ও পেশা', labelEn: 'Business / Prof.', amount: calc.bizTaxable, icon: <Store size={14} /> },
    { id: 'agriculture', labelBn: 'কৃষি আয়', labelEn: 'Agriculture', amount: calc.agriTaxable, icon: <Sprout size={14} /> },
    { id: 'financial', labelBn: 'ব্যাংক ও সঞ্চয়পত্র', labelEn: 'Financial Assets', amount: calc.financialTaxable, icon: <Landmark size={14} /> },
    { id: 'capital_other', labelBn: 'মূলধনি ও অন্যান্য', labelEn: 'Capital & Other', amount: calc.capGainTaxable + calc.otherTaxable, icon: <Coins size={14} /> }
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-mono tabular-nums font-bold text-zinc-900 focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors';

  return (
    <div className="space-y-6">
      {/* Top Profile & Profession Quick Presets Bar */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div>
            <p className="text-xs font-mono text-zinc-500">
              {isBn
                ? 'আয়কর আইন ২০২৩ (ধারা ৩০–৭৮ ও ১৬৩) · খাতভিত্তিক পূর্ণাঙ্গ গাণিতিক বিশ্লেষণ'
                : 'Income Tax Act 2023 (Sections 30–78 & 163) · Full Multi-Head Computation'}
            </p>
            <h3 className="text-lg font-black text-zinc-900">
              {isBn ? '১. করদাতার প্রোফাইল ও পেশাভিত্তিক প্রিসেট' : '1. Taxpayer Profile & Profession Presets'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('private_job')}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-emerald-50 hover:text-emerald-900 text-zinc-700 border border-zinc-200 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isBn ? 'বেসরকারি চাকরিজীবী' : 'Private Salaried'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('job_and_rent')}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-emerald-50 hover:text-emerald-900 text-zinc-700 border border-zinc-200 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isBn ? 'চাকরি + ঘরভাড়া' : 'Job + House Rent'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('doctor_freelancer')}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-emerald-50 hover:text-emerald-900 text-zinc-700 border border-zinc-200 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isBn ? 'ডাক্তার / পেশাজীবী' : 'Doctor / Freelancer'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset('mixed_business')}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-emerald-50 hover:text-emerald-900 text-zinc-700 border border-zinc-200 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isBn ? 'ব্যবসা + বাড়িভাড়া + কৃষি' : 'Business + Rent + Agri'}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-zinc-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={12} />
              <span>{isBn ? 'রিসেট' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Assessment Year Selector (Defaults to 2026-27) */}
        <TaxYearSelector
          value={assessmentYear}
          onChange={setAssessmentYear}
          language={language}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">
              {isBn ? 'করদাতার শ্রেণি (করমুক্ত সীমা)' : 'Taxpayer Category'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaxpayerCategory)}
              className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-900 focus:border-emerald-600 focus:outline-none"
            >
              {(Object.keys(yearConfig.thresholds) as TaxpayerCategory[]).map((key) => (
                <option key={key} value={key}>
                  {isBn
                    ? `${yearConfig.thresholds[key].labelBn} (${fmt(yearConfig.thresholds[key].amount)})`
                    : `${yearConfig.thresholds[key].labelEn} (${fmt(yearConfig.thresholds[key].amount)})`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">
              {isBn ? 'ন্যূনতম কর এলাকা (ধারা ১৬৩)' : 'Minimum Tax Area (u/s 163)'}
            </label>
            <select
              value={minTaxZone}
              onChange={(e) => setMinTaxZone(e.target.value as MinimumTaxZone)}
              className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-900 focus:border-emerald-600 focus:outline-none"
            >
              {(Object.keys(yearConfig.minimumTax) as MinimumTaxZone[]).map((key) => (
                <option key={key} value={key}>
                  {isBn ? yearConfig.minimumTax[key].labelBn : yearConfig.minimumTax[key].labelEn}
                </option>
              ))}
            </select>
            {yearConfig.newFilerMinTaxNoteBn && (
              <p className="text-[10px] text-zinc-500 mt-1">
                {isBn ? yearConfig.newFilerMinTaxNoteBn : yearConfig.newFilerMinTaxNoteEn}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5 truncate" title="প্রতিবন্ধী সন্তানের সংখ্যা (+৳৫০,০০০ প্রতি সন্তান)">
                {isBn ? 'প্রতিবন্ধী সন্তান' : 'Disabled Child'}
              </label>
              <input
                type="number"
                min={0}
                max={5}
                value={disabledChildrenCount}
                onChange={(e) => setDisabledChildrenCount(Math.max(0, parseInt(e.target.value || '0', 10)))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5 truncate" title="নিট সম্পদ ৪ কোটি টাকার বেশি হলে সারচার্জ প্রযোজ্য">
                {isBn ? 'নিট সম্পদ (কোটি)' : 'Wealth (Crore)'}
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={netWealthCrore}
                onChange={(e) => setNetWealthCrore(e.target.value)}
                placeholder="0"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Left Inputs (7 cols) | Right Live Mathematical Sheet (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: 7 Heads of Income + Investment Rebate + TDS/AIT */}
        <div className="xl:col-span-7 space-y-6">
          {/* Multi-Head Income Selector Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-5">
            <div>
              <h3 className="text-base font-black text-zinc-900">
                {isBn ? '২. আয়ের খাতভিত্তিক হিসাব (ধারা ৩০ — ৭টি খাত)' : '2. Income by Statutory Head (Section 30)'}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                {isBn
                  ? 'আপনার যে যে খাত থেকে আয় আছে সেই ট্যাবে গিয়ে বার্ষিক অংক বসান — প্রতিটি খাতের অনুমোদিত বাদ ও করযোগ্য আয় স্বয়ংক্রিয়ভাবে হিসাব হবে।'
                  : 'Fill any applicable head(s). Each head automatically computes statutory exemptions, repair/operating deductions, and net taxable income.'}
              </p>
            </div>

            {/* 6 Head Tabs with live tabular net amounts */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {headTabs.map((ht) => {
                const active = activeHead === ht.id;
                return (
                  <button
                    key={ht.id}
                    type="button"
                    onClick={() => setActiveHead(ht.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-50/80 border-emerald-500 text-emerald-950'
                        : 'bg-zinc-50/70 border-zinc-200 text-zinc-700 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <span className={active ? 'text-emerald-700' : 'text-zinc-500'}>{ht.icon}</span>
                      <span className="truncate">{isBn ? ht.labelBn : ht.labelEn}</span>
                    </div>
                    <p className="mt-1 text-xs font-mono tabular-nums font-black text-zinc-900">
                      {fmt(ht.amount)}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* HEAD 1: EMPLOYMENT */}
            {activeHead === 'employment' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'বার্ষিক মূল বেতন (Basic Salary)' : 'Annual Basic Salary (৳)'}
                    </label>
                    <input type="number" min={0} value={basicSalary} onChange={(e) => setBasicSalary(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'বাড়ি ভাড়া ভাতা (House Rent Allowance)' : 'House Rent Allowance (৳)'}
                    </label>
                    <input type="number" min={0} value={houseRentAllowance} onChange={(e) => setHouseRentAllowance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'চিকিৎসা ভাতা (Medical Allowance)' : 'Medical Allowance (৳)'}
                    </label>
                    <input type="number" min={0} value={medicalAllowance} onChange={(e) => setMedicalAllowance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'যাতায়াত ভাতা (Conveyance Allowance)' : 'Conveyance Allowance (৳)'}
                    </label>
                    <input type="number" min={0} value={conveyanceAllowance} onChange={(e) => setConveyanceAllowance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'উৎসব ও অন্যান্য বোনাস (Bonuses)' : 'Festival & Performance Bonuses (৳)'}
                    </label>
                    <input type="number" min={0} value={festivalBonus} onChange={(e) => setFestivalBonus(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'অন্যান্য ভাতা / ওভারটাইম / LFA' : 'Other Allowances / Overtime (৳)'}
                    </label>
                    <input type="number" min={0} value={otherSalaryAllowances} onChange={(e) => setOtherSalaryAllowances(e.target.value)} className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'নিয়োগকর্তার প্রভিডেন্ট ফান্ড অবদান (Employer PF Contribution)' : 'Employer Recognized PF Contribution (৳)'}
                    </label>
                    <input type="number" min={0} value={employerPfContribution} onChange={(e) => setEmployerPfContribution(e.target.value)} className={inputClass} />
                  </div>
                </div>

                {/* Live Formula Explanation Box */}
                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1.5">
                  <p className="font-bold text-zinc-800 flex items-center gap-1.5">
                    <Info size={13} className="text-emerald-600" />
                    {isBn ? 'গাণিতিক সূত্র (আয়কর আইন ২০২৩ — ৬ষ্ঠ তফসিল অংশ ১, অনুচ্ছেদ ২৭):' : 'Statutory Formula (ITA 2023, 6th Schedule Part 1, Para 27):'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono tabular-nums text-[11px] pt-1">
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'মোট চাকরি আয়' : 'Gross Salary'}</span>
                      <strong className="text-zinc-900">{fmt(calc.salaryGross)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'বাদ: অব্যাহতি min(১/৩, ৳৪.৫ লাখ)' : 'Less: min(1/3, ৳4.5L)'}</span>
                      <strong className="text-emerald-700">− {fmt(calc.salaryExemption)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'নিট করযোগ্য চাকরি আয়' : 'Taxable Salary'}</span>
                      <strong className="text-zinc-950">{fmt(calc.salaryTaxable)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* HEAD 2: HOUSE / PROPERTY RENT */}
            {activeHead === 'rent' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="flex items-center gap-2 p-1 bg-zinc-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPropertyType('residential')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      propertyType === 'residential' ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-600'
                    }`}
                  >
                    {isBn ? 'আবাসিক ঘরভাড়া (২৫% মেরামত ছাড়)' : 'Residential (25% Repair Allowance)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPropertyType('commercial')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      propertyType === 'commercial' ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-600'
                    }`}
                  >
                    {isBn ? 'বাণিজ্যিক ভাড়া (৩০% মেরামত ছাড়)' : 'Commercial (30% Repair Allowance)'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'বার্ষিক মোট প্রাপ্ত ভাড়া (Annual Rent)' : 'Annual Gross Rent Received (৳)'}
                    </label>
                    <input type="number" min={0} value={annualRentReceived} onChange={(e) => setAnnualRentReceived(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'শূন্যতা ভাতা (খালি থাকার ভাড়া বাদ)' : 'Vacancy Allowance (৳)'}
                    </label>
                    <input type="number" min={0} value={vacancyAllowance} onChange={(e) => setVacancyAllowance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'সিটি কর্পোরেশন / পৌর কর (Holding Tax)' : 'Municipal / Holding Tax (৳)'}
                    </label>
                    <input type="number" min={0} value={municipalTax} onChange={(e) => setMunicipalTax(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'ভূমি উন্নয়ন কর ও বিমা প্রিমিয়াম' : 'Land Revenue & Fire Insurance (৳)'}
                    </label>
                    <input type="number" min={0} value={landRevenueInsurance} onChange={(e) => setLandRevenueInsurance(e.target.value)} className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'গৃহনির্মাণ ঋণের বার্ষিক সুদ (Home Loan Interest)' : 'Interest on House Building Loan (৳)'}
                    </label>
                    <input type="number" min={0} value={houseLoanInterest} onChange={(e) => setHouseLoanInterest(e.target.value)} className={inputClass} />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1.5">
                  <p className="font-bold text-zinc-800 flex items-center gap-1.5">
                    <Info size={13} className="text-emerald-600" />
                    {isBn ? 'গাণিতিক সূত্র (আয়কর আইন ২০২৩ — ধারা ৩৮):' : 'Statutory Formula (ITA 2023, Section 38):'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums text-[11px] pt-1">
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'বার্ষিক মূল্য' : 'Annual Value'}</span>
                      <strong className="text-zinc-900">{fmt(calc.rentAnnualValue)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">
                        {isBn ? `মেরামত (${(calc.repairRate * 100).toFixed(0)}%)` : `Repair (${(calc.repairRate * 100).toFixed(0)}%)`}
                      </span>
                      <strong className="text-emerald-700">− {fmt(calc.rentRepairDeduction)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'পৌর কর ও সুদ' : 'Tax & Interest'}</span>
                      <strong className="text-emerald-700">− {fmt(calc.rentOtherDeductions)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'নিট ভাড়া আয়' : 'Taxable Rent'}</span>
                      <strong className="text-zinc-950">{fmt(calc.rentTaxable)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* HEAD 3: BUSINESS & PROFESSION */}
            {activeHead === 'business' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    {isBn ? 'পেশা বা ব্যবসার ধরন নির্বাচন করুন' : 'Business / Profession Type'}
                  </label>
                  <select
                    value={professionTitle}
                    onChange={(e) => setProfessionTitle(e.target.value)}
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-900 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="business">{isBn ? 'ব্যবসা / ট্রেডিং / ই-কমার্স / দোকান' : 'Trading / Retail / E-Commerce Business'}</option>
                    <option value="doctor_consultant">{isBn ? 'ডাক্তার / আইনজীবী / ইঞ্জিনিয়ার / কনসালটেন্ট' : 'Doctor / Lawyer / Engineer / Consultant'}</option>
                    <option value="freelancer">{isBn ? 'সফটওয়্যার ডেভেলপার / আইটি ফ্রিল্যান্সার' : 'Software Developer / IT Freelancer'}</option>
                    <option value="contractor">{isBn ? 'ঠিকাদারি / সরবরাহকারী (Contractor / Supplier)' : 'Contractor / Supplier'}</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'বার্ষিক মোট বিক্রি / পেশাগত ফি (Gross Revenue)' : 'Annual Gross Sales / Professional Fees (৳)'}
                    </label>
                    <input type="number" min={0} value={businessGrossRevenue} onChange={(e) => setBusinessGrossRevenue(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'পণ্য ক্রয় / কাঁচামাল ব্যয় (COGS)' : 'Cost of Goods Sold / Direct Cost (৳)'}
                    </label>
                    <input type="number" min={0} value={businessCogs} onChange={(e) => setBusinessCogs(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'অফিস ভাড়া, স্টাফ বেতন, বিদ্যুৎ ও অন্যান্য ব্যয়' : 'Office Rent, Staff Salary & Operating Exp (৳)'}
                    </label>
                    <input type="number" min={0} value={businessOperatingExp} onChange={(e) => setBusinessOperatingExp(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'সম্পদের অবচয় (Depreciation — ৩য় তফসিল)' : 'Depreciation Allowance (3rd Schedule) (৳)'}
                    </label>
                    <input type="number" min={0} value={businessDepreciation} onChange={(e) => setBusinessDepreciation(e.target.value)} className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'কর অব্যাহতিযোগ্য আইটি/সফটওয়্যার রপ্তানি আয় (যদি থাকে)' : 'Tax-Exempt IT/ITES Export Profit (if eligible) (৳)'}
                    </label>
                    <input type="number" min={0} value={itExportExemptIncome} onChange={(e) => setItExportExemptIncome(e.target.value)} className={inputClass} />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                  <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-[11px]">
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'মোট রেভিনিউ' : 'Gross Revenue'}</span>
                      <strong className="text-zinc-900">{fmt(calc.bizGross)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'বাদ: অনুমোদিত ব্যয় ও ছাড়' : 'Less: Expenses & Exempt'}</span>
                      <strong className="text-emerald-700">− {fmt(calc.bizTotalExpenses + calc.bizItExempt)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'নিট করযোগ্য মুনাফা' : 'Net Taxable Profit'}</span>
                      <strong className="text-zinc-950">{fmt(calc.bizTaxable)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* HEAD 4: AGRICULTURE */}
            {activeHead === 'agriculture' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="flex items-center gap-2 p-1 bg-zinc-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAgriHasBooks(false)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      !agriHasBooks ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-600'
                    }`}
                  >
                    {isBn ? 'হিসাব বই নেই (৬০% স্ট্যান্ডার্ড উৎপাদন ব্যয় বাদ)' : 'No Books (60% Standard Production Cost)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAgriHasBooks(true)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      agriHasBooks ? 'bg-white text-emerald-900 shadow-xs' : 'text-zinc-600'
                    }`}
                  >
                    {isBn ? 'হিসাব বই আছে (প্রকৃত খরচ বাদ)' : 'Books Maintained (Actual Expenses)'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'বার্ষিক মোট কৃষি বিক্রি (Gross Agricultural Sales)' : 'Annual Gross Agricultural Receipts (৳)'}
                    </label>
                    <input type="number" min={0} value={agriGrossReceipts} onChange={(e) => setAgriGrossReceipts(e.target.value)} className={inputClass} />
                  </div>
                  {agriHasBooks && (
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        {isBn ? 'প্রকৃত চাষাবাদ ও উৎপাদন ব্যয়' : 'Actual Production Expenses (৳)'}
                      </label>
                      <input type="number" min={0} value={agriActualCost} onChange={(e) => setAgriActualCost(e.target.value)} className={inputClass} />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'ভূমি উন্নয়ন কর ও কৃষি ঋণের সুদ' : 'Land Tax & Agri Loan Interest (৳)'}
                    </label>
                    <input type="number" min={0} value={agriOtherCost} onChange={(e) => setAgriOtherCost(e.target.value)} className={inputClass} />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                  <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-[11px]">
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'মোট কৃষি আয়' : 'Gross Agri'}</span>
                      <strong className="text-zinc-900">{fmt(calc.agriGross)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'বাদ: উৎপাদন ব্যয় ও অব্যাহতি' : 'Less: Cost & Exempt'}</span>
                      <strong className="text-emerald-700">− {fmt(calc.agriProductionCost + num(agriOtherCost) + calc.agriSoleExemption)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">{isBn ? 'নিট করযোগ্য কৃষি আয়' : 'Taxable Agri'}</span>
                      <strong className="text-zinc-950">{fmt(calc.agriTaxable)}</strong>
                    </div>
                  </div>
                  {calc.agriSoleExemption > 0 && (
                    <p className="text-[11px] text-emerald-700 mt-1.5 font-medium">
                      {isBn
                        ? `✓ শুধুমাত্র কৃষি আয় হওয়ায় অতিরিক্ত ${fmt(calc.agriSoleExemption)} কর অব্যাহতি প্রয়োগ করা হয়েছে।`
                        : `✓ Additional ${fmt(calc.agriSoleExemption)} sole-agriculture exemption applied.`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* HEAD 5: FINANCIAL ASSETS */}
            {activeHead === 'financial' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'ব্যাংক সুদ / এফডিআর মুনাফা' : 'Bank / FDR Interest (৳)'}
                    </label>
                    <input type="number" min={0} value={bankInterest} onChange={(e) => setBankInterest(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'সঞ্চয়পত্র মুনাফা (মোট)' : 'Sanchaypatra Profit (৳)'}
                    </label>
                    <input type="number" min={0} value={sanchaypatraProfit} onChange={(e) => setSanchaypatraProfit(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'শেয়ার লভ্যাংশ (Dividend)' : 'Cash Dividend (৳)'}
                    </label>
                    <input type="number" min={0} value={cashDividend} onChange={(e) => setCashDividend(e.target.value)} className={inputClass} />
                  </div>
                </div>
                <p className="text-[11px] text-zinc-500">
                  {isBn
                    ? 'নোট: ব্যাংক সুদ বা সঞ্চয়পত্র থেকে ব্যাংক যে উৎসে কর (১০%/১৫%) কেটে রেখেছে, তা নিচের "উৎসে কর্তিত কর (TDS)" ঘরে বসালে চূড়ান্ত কর থেকে সমন্বয় হয়ে যাবে।'
                    : 'Tip: Enter any 10%/15% tax deducted at source by banks in the TDS Credit section below to offset final payable tax.'}
                </p>
              </div>
            )}

            {/* HEAD 6 & 7: CAPITAL GAINS & OTHER SOURCES */}
            {activeHead === 'capital_other' && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'মূলধনি মুনাফা (Capital Gains — ধারা ৫৭)' : 'Capital Gains (Sec 57) (৳)'}
                    </label>
                    <input type="number" min={0} value={capitalGains} onChange={(e) => setCapitalGains(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'অন্যান্য উৎস (টিউশন, সম্মানী, রয়্যালটি — ধারা ৬৬)' : 'Other Sources (Honorarium, Royalty — Sec 66) (৳)'}
                    </label>
                    <input type="number" min={0} value={otherSourcesIncome} onChange={(e) => setOtherSourcesIncome(e.target.value)} className={inputClass} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. Investment Tax Rebate Section (ধারা ৭৮) */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
            <button
              type="button"
              onClick={() => setShowInvestmentSection((v) => !v)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <div>
                <h3 className="text-base font-black text-zinc-900 flex items-center gap-2">
                  <PiggyBank size={17} className="text-emerald-600" />
                  <span>{isBn ? '৩. বিনিয়োগজনিত কর রেয়াত (ধারা ৭৮)' : '3. Investment Tax Rebate (Section 78)'}</span>
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5 font-mono tabular-nums">
                  {isBn
                    ? `অনুমোদিত বিনিয়োগ: ${fmt(calc.allowableInvestment)} · প্রাপ্য কর রেয়াত: ${fmt(calc.appliedInvestmentRebate)}`
                    : `Eligible Investment: ${fmt(calc.allowableInvestment)} · Rebate Applied: ${fmt(calc.appliedInvestmentRebate)}`}
                </p>
              </div>
              <ChevronDown size={18} className={`text-zinc-500 transition-transform ${showInvestmentSection ? 'rotate-180' : ''}`} />
            </button>

            {showInvestmentSection && (
              <div className="space-y-4 pt-2 border-t border-zinc-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'ডিপিএস (সর্বোচ্চ ৳১,২০,০০০)' : 'DPS (Max ৳1,20,000)'}
                    </label>
                    <input type="number" min={0} value={invDps} onChange={(e) => setInvDps(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'সঞ্চয়পত্র (সর্বোচ্চ ৳৫,০০,০০০)' : 'Sanchaypatra (Max ৳5,00,000)'}
                    </label>
                    <input type="number" min={0} value={invSanchaypatra} onChange={(e) => setInvSanchaypatra(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'জীবন বিমা প্রিমিয়াম' : 'Life Insurance Premium (৳)'}
                    </label>
                    <input type="number" min={0} value={invLifeInsurance} onChange={(e) => setInvLifeInsurance(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'শেয়ার / মিউচুয়াল ফান্ড / বন্ড' : 'Shares / Mutual Fund / Bonds'}
                    </label>
                    <input type="number" min={0} value={invSharesMutualFund} onChange={(e) => setInvSharesMutualFund(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'প্রভিডেন্ট ফান্ড (নিজ + নিয়োগকর্তা)' : 'Recognized PF (Self + Employer)'}
                    </label>
                    <input type="number" min={0} value={invProvidentFund} onChange={(e) => setInvProvidentFund(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      {isBn ? 'যাকাত ফান্ড / অনুমোদিত দান' : 'Zakat Fund / Approved Charity'}
                    </label>
                    <input type="number" min={0} value={invZakatDonation} onChange={(e) => setInvZakatDonation(e.target.value)} className={inputClass} />
                  </div>
                </div>

                {/* Transparent 3-Way Minimum Formula Table */}
                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-xs space-y-1.5">
                  <p className="font-bold text-emerald-950">
                    {isBn
                      ? 'ধারা ৭৮ রেয়াত সূত্র: নিচের ৩টির মধ্যে যেটি সর্বনিম্ন সেটিই কর রেয়াত:'
                      : 'Section 78 Rebate Formula — Lowest of the 3 values:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono tabular-nums text-[11px] pt-1">
                    <div className="p-2 rounded-lg bg-white border border-emerald-200/60">
                      <span className="text-zinc-500 block">{isBn ? 'ক) করযোগ্য আয়ের ৩%' : 'A) 3% of Taxable Income'}</span>
                      <strong className="text-zinc-900">{fmt(calc.rebateOptionA)}</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-white border border-emerald-200/60">
                      <span className="text-zinc-500 block">{isBn ? 'খ) অনুমোদিত বিনিয়োগের ১৫%' : 'B) 15% of Allowable Inv.'}</span>
                      <strong className="text-zinc-900">{fmt(calc.rebateOptionB)}</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-white border border-emerald-200/60">
                      <span className="text-zinc-500 block">{isBn ? 'গ) সর্বোচ্চ সীমা' : 'C) Statutory Cap'}</span>
                      <strong className="text-zinc-900">{fmt(calc.rebateOptionC)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. TDS & Advance Tax Credits */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-black text-zinc-900">
              {isBn ? '৪. ইতোমধ্যে পরিশোধিত উৎসে কর (TDS) ও অগ্রিম কর (AIT)' : '4. Tax Already Deducted (TDS) & Advance Tax (AIT)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  {isBn ? 'বেতন থেকে কর্তিত TDS' : 'Salary TDS Deducted (৳)'}
                </label>
                <input type="number" min={0} value={tdsSalary} onChange={(e) => setTdsSalary(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  {isBn ? 'ব্যাংক / সঞ্চয়পত্র / বিল TDS' : 'Bank / Sanchaypatra / Bill TDS'}
                </label>
                <input type="number" min={0} value={tdsBankOther} onChange={(e) => setTdsBankOther(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  {isBn ? 'গাড়ি / অগ্রিম কর (AIT)' : 'Car / Advance Income Tax (AIT)'}
                </label>
                <input type="number" min={0} value={aitCarAdvance} onChange={(e) => setAitCarAdvance(e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Detailed Mathematical Computation Sheet (Sticky) */}
        <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-6">
          {/* Primary Summary Card */}
          <div className="bg-zinc-950 text-white border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-800">
              <div>
                <p className="text-xs font-mono text-zinc-400">
                  {isBn
                    ? `${yearConfig.labelBn} · ${yearConfig.thresholds[category].labelBn}`
                    : `${yearConfig.labelEn} · ${yearConfig.thresholds[category].labelEn}`}
                </p>
                <h3 className="text-lg font-black mt-0.5">
                  {isBn ? 'চূড়ান্ত আয়কর হিসাবপত্র' : 'Live Tax Computation Sheet'}
                </h3>
              </div>
              <Calculator size={20} className="text-emerald-400 shrink-0" />
            </div>

            {/* Key KPI Strip */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[11px] text-zinc-400 block">
                  {isBn ? 'মোট করযোগ্য আয়' : 'Total Taxable Income'}
                </span>
                <span className="text-lg font-mono tabular-nums font-black text-white">
                  {fmt(calc.totalTaxableIncome)}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800">
                <span className="text-[11px] text-zinc-400 block">
                  {isBn ? 'কার্যকর কর হার (Effective)' : 'Effective Tax Rate'}
                </span>
                <span className="text-lg font-mono tabular-nums font-black text-emerald-400">
                  {calc.effectiveRate.toFixed(2)}%
                </span>
              </div>
            </div>

            {/* Step-by-Step Math Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-400">{isBn ? 'মোট প্রাপ্তি (সকল খাত)' : 'Total Gross Receipts'}</span>
                <span className="font-mono tabular-nums font-bold">{fmt(calc.totalGrossReceipts)}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-400">{isBn ? 'বাদ: অব্যাহতি ও অনুমোদিত ব্যয়' : 'Less: Exemptions & Deductions'}</span>
                <span className="font-mono tabular-nums font-bold text-emerald-400">− {fmt(calc.totalExemptionsAndDeductions)}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-400">{isBn ? 'ধাপভিত্তিক মোট কর (রেয়াত পূর্ব)' : 'Gross Tax (Before Rebate)'}</span>
                <span className="font-mono tabular-nums font-bold">{fmt(calc.grossTaxBeforeRebate)}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-400">{isBn ? 'বাদ: বিনিয়োগ কর রেয়াত (ধারা ৭৮)' : 'Less: Investment Rebate (u/s 78)'}</span>
                <span className="font-mono tabular-nums font-bold text-emerald-400">− {fmt(calc.appliedInvestmentRebate)}</span>
              </div>
              {calc.minimumTaxApplied && (
                <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80 text-amber-300">
                  <span>{isBn ? 'ন্যূনতম কর প্রযোজ্য (ধারা ১৬৩)' : 'Minimum Tax Floor (u/s 163)'}</span>
                  <span className="font-mono tabular-nums font-bold">{fmt(calc.minTaxRequired)}</span>
                </div>
              )}
              {calc.surchargeAmount > 0 && (
                <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80 text-amber-300">
                  <span>
                    {isBn
                      ? `যোগ: নিট সম্পদ সারচার্জ (${(calc.surchargeRate * 100).toFixed(0)}%)`
                      : `Add: Wealth Surcharge (${(calc.surchargeRate * 100).toFixed(0)}%)`}
                  </span>
                  <span className="font-mono tabular-nums font-bold">+ {fmt(calc.surchargeAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-200 font-bold">{isBn ? 'মোট আয়কর দায় (Total Liability)' : 'Total Tax Liability'}</span>
                <span className="font-mono tabular-nums font-black text-base text-white">{fmt(calc.totalTaxLiability)}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-zinc-800/80">
                <span className="text-zinc-400">{isBn ? 'বাদ: উৎসে কর (TDS) ও অগ্রিম কর (AIT)' : 'Less: TDS & AIT Already Paid'}</span>
                <span className="font-mono tabular-nums font-bold text-sky-400">− {fmt(calc.totalTdsAitCredits)}</span>
              </div>
            </div>

            {/* Final Payable / Refund Highlight */}
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-emerald-300">
                  {calc.netPayableOrRefund >= 0
                    ? (isBn ? 'চূড়ান্ত নিট প্রদেয় আয়কর' : 'Net Tax Payable')
                    : (isBn ? 'অতিরিক্ত প্রদত্ত / ফেরতযোগ্য কর' : 'Excess Tax / Refundable')}
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5 font-mono tabular-nums">
                  {isBn
                    ? `মাসিক গড় কর সঞ্চয়: ${fmt(calc.monthlyTaxReserve)} / মাস`
                    : `Monthly Tax Reserve: ${fmt(calc.monthlyTaxReserve)} / mo`}
                </p>
              </div>
              <span className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-white">
                {fmt(Math.abs(calc.netPayableOrRefund))}
              </span>
            </div>

            {/* Save & Export Actions */}
            <div className="space-y-3 pt-2 border-t border-zinc-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={isBn ? `হিসাবের নাম (যেমন: ${assessmentYear} ফাইনাল)` : `Label (e.g. AY ${assessmentYear} Final)`}
                  className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={saveToHistory}
                  disabled={saving || calc.totalGrossReceipts <= 0}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Save size={14} />
                  <span>{saving ? (isBn ? 'সেভ হচ্ছে...' : 'Saving...') : (isBn ? 'হিস্ট্রিতে সেভ' : 'Save')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={downloadReportTxt}
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileText size={14} />
                  <span>{isBn ? 'হিসাব শিট ডাউনলোড' : 'Download Sheet'}</span>
                </button>
                <button
                  type="button"
                  onClick={saveToDrive}
                  disabled={isSavingToDrive}
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Cloud size={14} className="text-sky-400" />
                  <span>{isSavingToDrive ? '...' : (isBn ? 'ড্রাইভে সেভ' : 'Save to Drive')}</span>
                </button>
              </div>

              {statusNotice && (
                <div
                  className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    statusNotice.type === 'success'
                      ? 'bg-emerald-950/80 border border-emerald-700 text-emerald-200'
                      : 'bg-rose-950/80 border border-rose-700 text-rose-200'
                  }`}
                >
                  {statusNotice.type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  <span>{statusNotice.text}</span>
                </div>
              )}
            </div>
          </div>

          {/* Step-by-Step Progressive Slab Table */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-zinc-900">
                  {isBn
                    ? `ধাপভিত্তিক করের বিস্তারিত টেবিল (${yearConfig.labelBn})`
                    : `Progressive Tax Slab Breakdown (${yearConfig.labelEn})`}
                </h4>
                <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                  {isBn ? yearConfig.actRefBn : yearConfig.actRefEn}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-emerald-800 shrink-0">
                {isBn ? `সীমা: ${fmt(calc.taxFreeThreshold)}` : `Threshold: ${fmt(calc.taxFreeThreshold)}`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500">
                    <th className="py-2 text-left font-bold">{isBn ? 'কর ধাপ' : 'Tax Slab'}</th>
                    <th className="py-2 text-right font-bold">{isBn ? 'আয়ের অংশ' : 'Income Slice'}</th>
                    <th className="py-2 text-right font-bold">{isBn ? 'হার' : 'Rate'}</th>
                    <th className="py-2 text-right font-bold">{isBn ? 'কর (৳)' : 'Tax (৳)'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-mono tabular-nums">
                  {calc.slabs.map((slab, idx) => (
                    <tr
                      key={idx}
                      className={slab.taxableSlice > 0 ? 'text-zinc-900' : 'text-zinc-400'}
                    >
                      <td className="py-2 pr-2 font-sans font-medium">{isBn ? slab.labelBn : slab.labelEn}</td>
                      <td className="py-2 text-right">{fmt(slab.taxableSlice)}</td>
                      <td className="py-2 text-right">{(slab.rate * 100).toFixed(0)}%</td>
                      <td className="py-2 text-right font-bold">{fmt(slab.taxAmount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-zinc-200 font-mono tabular-nums font-black text-zinc-950">
                    <td className="pt-2.5 font-sans">{isBn ? 'মোট কর (রেয়াত পূর্ব)' : 'Total Gross Tax'}</td>
                    <td className="pt-2.5 text-right">{fmt(calc.totalTaxableIncome)}</td>
                    <td className="pt-2.5 text-right">—</td>
                    <td className="pt-2.5 text-right text-emerald-700">{fmt(calc.grossTaxBeforeRebate)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Head-Wise Contribution Summary Table */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-zinc-900">
                {isBn ? 'খাতভিত্তিক করযোগ্য আয়ের সারসংক্ষেপ' : 'Head-Wise Taxable Income Summary'}
              </h4>
              <button
                type="button"
                onClick={() => window.print()}
                className="text-xs font-bold text-zinc-600 hover:text-zinc-900 flex items-center gap-1 cursor-pointer"
              >
                <Printer size={13} />
                <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
              </button>
            </div>
            <div className="divide-y divide-zinc-100 text-xs">
              {headTabs.map((ht) => (
                <div key={ht.id} className="py-2 flex items-center justify-between">
                  <span className="text-zinc-700 font-medium flex items-center gap-2">
                    <span className="text-zinc-400">{ht.icon}</span>
                    {isBn ? ht.labelBn : ht.labelEn}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-zinc-900">{fmt(ht.amount)}</span>
                </div>
              ))}
              <div className="pt-2.5 flex items-center justify-between font-black text-zinc-950">
                <span>{isBn ? 'মোট করযোগ্য আয় (সকল খাত)' : 'Total Taxable Income'}</span>
                <span className="font-mono tabular-nums text-emerald-700">{fmt(calc.totalTaxableIncome)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
