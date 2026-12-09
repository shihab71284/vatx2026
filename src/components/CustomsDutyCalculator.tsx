import React, { useEffect, useMemo, useState } from "react";
import { Calculator, Printer, Search, Ship, Sparkles, X } from "lucide-react";

interface TariffRow {
  hs: string;
  desc: string;
  cd: number;
  rd: number;
  sd: number;
  vat: number;
  ait: number;
  at: number;
}

interface HsPreset {
  code: string;
  label: string;
  cd: number;
  rd: number;
  sd: number;
  vat: number;
  ait: number;
  at: number;
}

const HS_PRESETS: HsPreset[] = [
  { code: "8517.13", label: "Smartphones (HS 8517.13)", cd: 25, rd: 3, sd: 20, vat: 15, ait: 5, at: 5 },
  { code: "8471.30", label: "Laptops / Notebooks (HS 8471.30)", cd: 5, rd: 0, sd: 0, vat: 15, ait: 5, at: 5 },
  { code: "8541.43", label: "Solar Panels (HS 8541.43)", cd: 0, rd: 0, sd: 0, vat: 0, ait: 5, at: 0 },
  { code: "8703.80", label: "Electric Vehicles (HS 8703.80)", cd: 25, rd: 3, sd: 20, vat: 15, ait: 5, at: 5 },
  { code: "8479.89", label: "Capital Machinery (HS 8479)", cd: 1, rd: 0, sd: 0, vat: 0, ait: 0, at: 0 },
  { code: "5208.11", label: "Woven Cotton Fabrics (HS 5208)", cd: 25, rd: 3, sd: 20, vat: 15, ait: 5, at: 5 },
  { code: "3304.99", label: "Cosmetics & Skincare (HS 3304)", cd: 25, rd: 3, sd: 45, vat: 15, ait: 5, at: 5 },
];

const FX_RATES: Record<string, number> = { BDT: 1, USD: 120, EUR: 130, CNY: 16.6 };

export default function CustomsDutyCalculator() {
  const [currency, setCurrency] = useState("USD");
  const [fxRate, setFxRate] = useState(120);
  const [fobValue, setFobValue] = useState(5000);
  const [freightPct, setFreightPct] = useState(1);
  const [insurancePct, setInsurancePct] = useState(1);
  const [importerType, setImporterType] = useState<"commercial" | "industrial">("commercial");

  const [cdRate, setCdRate] = useState(25);
  const [rdRate, setRdRate] = useState(3);
  const [sdRate, setSdRate] = useState(20);
  const [vatRate, setVatRate] = useState(15);
  const [aitRate, setAitRate] = useState(5);
  const [atRate, setAtRate] = useState(5);

  const [tariffDb, setTariffDb] = useState<TariffRow[]>([]);
  const [tariffLoading, setTariffLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTariff, setSelectedTariff] = useState<TariffRow | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  useEffect(() => {
    let active = true;
    fetch("/data/tariff-db.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setTariffDb(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setTariffLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const searchResults = useMemo(() => {
    if (!tariffDb.length) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tariffDb.slice(0, 20);
    const qDigits = q.replace(/[\s.]/g, "");
    const prefix: TariffRow[] = [];
    const rest: TariffRow[] = [];
    for (let i = 0; i < tariffDb.length; i++) {
      const row = tariffDb[i];
      const hsLow = row.hs.toLowerCase();
      if (qDigits && (hsLow.startsWith(qDigits) || hsLow.replace(/^0+/, "").startsWith(qDigits))) {
        prefix.push(row);
      } else if (hsLow.includes(qDigits || q) || row.desc.toLowerCase().includes(q)) {
        rest.push(row);
      }
      if (prefix.length + rest.length >= 25 && prefix.length >= 25) break;
    }
    return prefix.concat(rest).slice(0, 25);
  }, [tariffDb, searchQuery]);

  const applyTariffRow = (row: TariffRow) => {
    setSelectedTariff(row);
    setSearchQuery(`${row.hs} — ${row.desc}`);
    setCdRate(row.cd);
    setRdRate(row.rd);
    setSdRate(row.sd);
    setVatRate(row.vat);
    setAitRate(row.ait);
    setAtRate(importerType === "industrial" && row.at <= 100 ? Math.min(row.at, 3) : row.at);
    setShowDropdown(false);
  };

  const applyPreset = (p: HsPreset) => {
    setSelectedTariff(null);
    setSearchQuery(p.label);
    setCdRate(p.cd);
    setRdRate(p.rd);
    setSdRate(p.sd);
    setVatRate(p.vat);
    setAitRate(p.ait);
    setAtRate(importerType === "industrial" ? Math.min(p.at, 3) : p.at);
  };

  const handleCurrencyChange = (cur: string) => {
    setCurrency(cur);
    setFxRate(FX_RATES[cur] ?? 120);
  };

  const calc = useMemo(() => {
    const fobBdt = fobValue * fxRate;
    const freight = fobBdt * (freightPct / 100);
    const insurance = fobBdt * (insurancePct / 100);
    const cif = fobBdt + freight + insurance;
    const landing = cif * 0.01;
    const av = cif + landing;

    const cd = cdRate > 100 ? cdRate : av * (cdRate / 100);
    const rd = rdRate > 100 ? rdRate : av * (rdRate / 100);
    const sdBase = av + cd + rd;
    const sd = sdRate > 500 ? sdRate : sdBase * (sdRate / 100);
    const vatBase = sdBase + sd;
    const vat = vatRate > 100 ? vatRate : vatBase * (vatRate / 100);
    const ait = aitRate > 100 ? aitRate : av * (aitRate / 100);
    const effAtRate = atRate > 100 ? atRate : importerType === "industrial" ? Math.min(atRate, 3) : atRate;
    const at = effAtRate > 100 ? effAtRate : vatBase * (effAtRate / 100);

    const totalTax = cd + rd + sd + vat + ait + at;
    const tti = av > 0 ? (totalTax / av) * 100 : 0;
    const landedCost = av + totalTax;

    const items = [
      { label: `CD (${cdRate > 100 ? `Fixed ৳${cdRate}` : `${cdRate}%`})`, val: cd, color: "bg-indigo-500" },
      { label: `RD (${rdRate > 100 ? `Fixed ৳${rdRate}` : `${rdRate}%`})`, val: rd, color: "bg-sky-500" },
      { label: `SD (${sdRate > 500 ? `Fixed ৳${sdRate}` : `${sdRate}%`})`, val: sd, color: "bg-amber-500" },
      { label: `VAT (${vatRate > 100 ? `Fixed ৳${vatRate}` : `${vatRate}%`} on AV+CD+RD+SD)`, val: vat, color: "bg-emerald-500" },
      { label: `AIT (${aitRate > 100 ? `Fixed ৳${aitRate}` : `${aitRate}%`})`, val: ait, color: "bg-teal-500" },
      { label: `AT (${effAtRate > 100 ? `Fixed ৳${effAtRate}` : `${effAtRate}%`})`, val: at, color: "bg-rose-500" },
    ];
    return { cif, av, totalTax, tti, landedCost, items };
  }, [fobValue, fxRate, freightPct, insurancePct, cdRate, rdRate, sdRate, vatRate, aitRate, atRate, importerType]);

  const fmt = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Ship size={14} /> Bangladesh NBR Cascading Duty Engine
          </div>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator size={20} className="text-emerald-500" /> Customs Duty &amp; Total Tax Incidence (TTI) Calculator
          </h3>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Printer size={14} /> Print Duty Estimate
        </button>
      </div>

      <div className="relative">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Search size={13} className="text-emerald-500" /> Search Full NBR Tariff ({tariffDb.length > 0 ? `${tariffDb.length.toLocaleString()} HS Codes` : tariffLoading ? "Loading..." : "Presets Ready"})
          </span>
          {selectedTariff && (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              Selected: {selectedTariff.hs}
            </span>
          )}
        </label>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
              setActiveIdx(-1);
            }}
            onKeyDown={(e) => {
              if (!showDropdown || searchResults.length === 0) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((prev) => (prev + 1) % searchResults.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((prev) => (prev - 1 + searchResults.length) % searchResults.length);
              } else if (e.key === "Enter" && activeIdx >= 0 && searchResults[activeIdx]) {
                e.preventDefault();
                applyTariffRow(searchResults[activeIdx]);
              } else if (e.key === "Escape") {
                setShowDropdown(false);
              }
            }}
            placeholder="Type HS Code (e.g. 85171300, 01012900) or product name (e.g. Smartphone, Solar, Laptop)..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-3.5 pr-9 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTariff(null);
              }}
              aria-label="Clear HS search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
        {showDropdown && searchResults.length > 0 && (
          <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg">
            {searchResults.map((row) => (
              <button
                key={row.hs}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyTariffRow(row);
                }}
                className="w-full text-left px-3.5 py-2 text-xs hover:bg-emerald-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 last:border-b-0 flex items-center justify-between gap-2"
              >
                <span className="truncate">
                  <strong className="font-mono text-emerald-600 dark:text-emerald-400 mr-2">{row.hs}</strong>
                  <span className="text-slate-700 dark:text-slate-200">{row.desc}</span>
                </span>
                <span className="shrink-0 text-[11px] text-slate-500 font-mono">
                  CD:{row.cd > 100 ? `৳${row.cd}` : `${row.cd}%`} SD:{row.sd > 500 ? `৳${row.sd}` : `${row.sd}%`} VAT:{row.vat > 100 ? `৳${row.vat}` : `${row.vat}%`}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
          <Sparkles size={13} className="text-amber-500" /> 1-Click Popular Bangladesh HS Presets
        </div>
        <div className="flex flex-wrap gap-2">
          {HS_PRESETS.map((p) => (
            <button
              key={p.code}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Currency</label>
          <select value={currency} onChange={(e) => handleCurrencyChange(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm">
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="CNY">CNY (¥)</option>
            <option value="BDT">BDT (৳)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">FOB Value ({currency})</label>
          <input type="number" value={fobValue} min={0} onChange={(e) => setFobValue(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Exchange Rate (1 {currency} = BDT)</label>
          <input type="number" step="0.1" value={fxRate} min={1} onChange={(e) => setFxRate(Number(e.target.value) || 1)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Importer Type (AT Rule)</label>
          <select value={importerType} onChange={(e) => setImporterType(e.target.value as "commercial" | "industrial")} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm">
            <option value="commercial">Commercial Importer (AT 5%)</option>
            <option value="industrial">Industrial / Raw Material (AT ≤3%)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          [cdRate > 100 ? "CD (Fixed ৳)" : "CD %", cdRate, setCdRate],
          [rdRate > 100 ? "RD (Fixed ৳)" : "RD %", rdRate, setRdRate],
          [sdRate > 500 ? "SD (Fixed ৳)" : "SD %", sdRate, setSdRate],
          [vatRate > 100 ? "VAT (Fixed ৳)" : "VAT %", vatRate, setVatRate],
          [aitRate > 100 ? "AIT (Fixed ৳)" : "AIT %", aitRate, setAitRate],
          [atRate > 100 ? "AT (Fixed ৳)" : "AT %", atRate, setAtRate],
        ].map(([label, val, setter]) => (
          <div key={String(label)}>
            <label className="block text-xs font-semibold text-slate-500 mb-1">{String(label)}</label>
            <input
              type="number"
              step="0.5"
              min={0}
              value={Number(val)}
              onChange={(e) => (setter as React.Dispatch<React.SetStateAction<number>>)(Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-sm"
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4">
        <div>
          <div className="text-xs text-slate-500">Assessable Value (CIF + 1%)</div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">{fmt(calc.av)}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Total Customs Duties &amp; Taxes</div>
          <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{fmt(calc.totalTax)}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Total Tax Incidence (TTI)</div>
          <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400">{calc.tti.toFixed(2)}%</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Total Landed Cost</div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">{fmt(calc.landedCost)}</div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Cascading Duty Waterfall Breakdown</div>
        {calc.items.map((item) => {
          const pct = calc.totalTax > 0 ? Math.round((item.val / calc.totalTax) * 100) : 0;
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>{item.label}</span>
                <span>{fmt(item.val)} ({pct}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${item.color}`} style={{ width: `${Math.max(pct, item.val > 0 ? 3 : 0)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
