import React from 'react';
import { Calendar, Check } from 'lucide-react';
import {
  ASSESSMENT_YEARS,
  TAX_YEAR_CONFIGS,
  type AssessmentYear
} from '../config/taxYearSlabs';

interface TaxYearSelectorProps {
  value: AssessmentYear;
  onChange: (year: AssessmentYear) => void;
  language?: 'en' | 'bn';
}

export default function TaxYearSelector({
  value,
  onChange,
  language = 'bn'
}: TaxYearSelectorProps) {
  const isBn = language === 'bn';
  const activeConfig = TAX_YEAR_CONFIGS[value];

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-emerald-700 shrink-0" />
          <span className="text-xs font-black text-zinc-900">
            {isBn ? 'করবর্ষ নির্বাচন করুন (Assessment Year)' : 'Select Assessment Year'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-500">
          {isBn ? activeConfig.actRefBn : activeConfig.actRefEn}
        </span>
      </div>

      {/* Segmented Year Selector */}
      <div
        role="radiogroup"
        aria-label={isBn ? 'করবর্ষ নির্বাচন' : 'Assessment Year Selector'}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {ASSESSMENT_YEARS.map((yearKey) => {
          const cfg = TAX_YEAR_CONFIGS[yearKey];
          const isSelected = value === yearKey;
          const isCurrentDefault = yearKey === '2026-27';

          return (
            <button
              key={yearKey}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(yearKey)}
              className={`relative flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-950 text-white border-emerald-800 shadow-sm'
                  : 'bg-white text-zinc-800 border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50/40'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black tracking-tight">
                    {isBn ? cfg.labelBn : cfg.labelEn}
                  </span>
                  {isCurrentDefault && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isBn ? 'সর্বশেষ' : 'Current'}
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] font-mono mt-0.5 ${
                    isSelected ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  {isBn ? cfg.incomeYearBn : cfg.incomeYearEn}
                </p>
              </div>

              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isSelected
                    ? 'bg-emerald-500 border-emerald-400 text-white'
                    : 'border-zinc-300 bg-zinc-50'
                }`}
              >
                {isSelected && <Check size={11} strokeWidth={3} />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Active Year Statutory Summary Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2 border-t border-zinc-200/80 text-[11px]">
        <p className="text-zinc-700 font-medium leading-relaxed">
          {isBn ? activeConfig.summaryBn : activeConfig.summaryEn}
        </p>
        <span className="font-mono tabular-nums font-bold text-emerald-800 whitespace-nowrap shrink-0">
          {activeConfig.rateSummary}
        </span>
      </div>
    </div>
  );
}
