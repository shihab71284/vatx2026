import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, HelpCircle, Link2 } from 'lucide-react';
import {
  FAQ_ITEMS,
  buildFaqPageJsonLd,
  getFaqPlainAnswerText,
  type FaqItem,
  type FaqTopic
} from '../data/faqData';
import type { WorkspaceId } from '../config/navigationRegistry';

interface DashboardFaqAccordionProps {
  language: 'en' | 'bn';
  /** Optional topic filter for service-specific FAQ subsets (e.g. ['income-tax', 'deadlines']) */
  topics?: FaqTopic[];
  /** Show language mode toggle to inspect BN, EN, or both side-by-side */
  allowBilingualToggle?: boolean;
  /** Optional section heading override */
  headingBn?: string;
  headingEn?: string;
  /** Callback to jump to an on-page calculator/tool workspace */
  onNavigateTab?: (tab: WorkspaceId) => void;
  /** Sync the page's <script id="vatx-faq-jsonld"> from the single source of truth */
  syncJsonLd?: boolean;
}

const TOPIC_TABS: { id: 'all' | FaqTopic; labelBn: string; labelEn: string }[] = [
  { id: 'all', labelBn: 'সব প্রশ্ন', labelEn: 'All FAQs' },
  { id: 'deadlines', labelBn: 'সময়সীমা ২০২৬-২৭', labelEn: 'Deadlines 2026-27' },
  { id: 'income-tax', labelBn: 'আয়কর ও চালান', labelEn: 'Income Tax' },
  { id: 'vat', labelBn: 'ভ্যাট ও মূসক', labelEn: 'VAT & Mushak' },
  { id: 'tds-scripts', labelBn: 'টিডিএস স্ক্রিপ্ট', labelEn: 'TDS Scripts' },
  { id: 'ocr', labelBn: 'ওসিআর টুলস', labelEn: 'OCR Tools' },
  { id: 'contact', labelBn: 'যোগাযোগ', labelEn: 'Contact' }
];

export default function DashboardFaqAccordion({
  language,
  topics,
  allowBilingualToggle = true,
  headingBn,
  headingEn,
  onNavigateTab,
  syncJsonLd = true
}: DashboardFaqAccordionProps) {
  const isBn = language === 'bn';
  const [selectedTopic, setSelectedTopic] = useState<'all' | FaqTopic>('all');
  const [langScope, setLangScope] = useState<'active' | 'both'>('active');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const containerRef = useRef<HTMLElement>(null);

  // Filter items from single-source FAQ_ITEMS
  const filteredItems = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      if (topics && topics.length > 0 && !topics.includes(item.topic)) return false;
      if (!topics && selectedTopic !== 'all' && item.topic !== selectedTopic) return false;
      if (langScope === 'active' && item.lang !== language) return false;
      return true;
    });
  }, [topics, selectedTopic, langScope, language]);

  const displayedItems = filteredItems.slice(0, visibleCount);

  // Keep <script id="vatx-faq-jsonld"> in <head> synchronized with the exact same FAQ_ITEMS source
  useEffect(() => {
    if (!syncJsonLd) return;
    const jsonLdItems = topics && topics.length > 0
      ? FAQ_ITEMS.filter((i) => topics.includes(i.topic))
      : FAQ_ITEMS;

    let script = document.getElementById('vatx-faq-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'vatx-faq-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildFaqPageJsonLd(jsonLdItems));
  }, [syncJsonLd, topics]);

  // Deep-link hash support: open matching native <details id="faq-..."> and scroll into view
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash || !hash.startsWith('faq-')) return;

      const targetItem = FAQ_ITEMS.find((i) => i.id === hash);
      if (targetItem && langScope === 'active' && targetItem.lang !== language) {
        setLangScope('both');
      }
      if (filteredItems.length > visibleCount) {
        setVisibleCount(FAQ_ITEMS.length);
      }

      requestAnimationFrame(() => {
        const el = document.getElementById(hash) as HTMLDetailsElement | null;
        if (el && el.tagName === 'DETAILS') {
          el.open = true;
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const summary = el.querySelector('summary');
          if (summary instanceof HTMLElement) {
            summary.focus({ preventScroll: true });
          }
        }
      });
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [language, langScope, filteredItems.length, visibleCount]);

  const copyDeepLink = (item: FaqItem) => {
    const url = `${window.location.origin}${window.location.pathname}#${item.id}`;
    window.history.replaceState(null, '', `#${item.id}`);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
  };

  return (
    <section
      ref={containerRef}
      id="vatx-faq-section"
      aria-labelledby="vatx-faq-heading"
      className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5 [contain:layout]"
      style={{ fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif" }}
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-zinc-100">
        <div>
          <p className="text-xs font-mono text-emerald-800 font-bold flex items-center gap-1.5">
            <HelpCircle size={14} aria-hidden="true" />
            <span>
              {isBn
                ? 'সাধারণ জিজ্ঞাসা (Schema.org FAQPage সিঙ্কড)'
                : 'Frequently Asked Questions (Synced with Schema.org FAQPage)'}
            </span>
          </p>
          <h2 id="vatx-faq-heading" className="text-xl sm:text-2xl font-black text-zinc-900 mt-1">
            {isBn
              ? headingBn || 'আয়কর, ভ্যাট ও এনবিআর টিডিএস বিষয়ক সাধারণ প্রশ্নোত্তর'
              : headingEn || 'Bangladesh Income Tax, VAT & NBR Filing FAQs'}
          </h2>
        </div>

        {allowBilingualToggle && (
          <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setLangScope('active')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                langScope === 'active'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              {isBn ? 'শুধু বাংলা' : 'English Only'}
            </button>
            <button
              type="button"
              onClick={() => setLangScope('both')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                langScope === 'both'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              {isBn ? 'বাংলা + English' : 'EN + বাংলা'}
            </button>
          </div>
        )}
      </div>

      {/* Topic Filter Bar (Only when showing full Dashboard FAQ) */}
      {!topics && (
        <div
          role="tablist"
          aria-label={isBn ? 'প্রশ্নের বিষয় ফিল্টার' : 'Filter FAQs by topic'}
          className="flex flex-wrap gap-2"
        >
          {TOPIC_TABS.map((tab) => {
            const active = selectedTopic === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedTopic(tab.id);
                  setVisibleCount(8);
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  active
                    ? 'bg-emerald-950 text-white border-emerald-900'
                    : 'bg-zinc-50 text-zinc-800 border-zinc-200 hover:bg-emerald-50 hover:border-emerald-300'
                }`}
              >
                {isBn ? tab.labelBn : tab.labelEn}
              </button>
            );
          })}
        </div>
      )}

      {/* Native <details> / <summary> FAQ List (Works without JavaScript, keyboard-native) */}
      <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl overflow-hidden bg-white">
        {displayedItems.map((item) => {
          const exactAnswerText = getFaqPlainAnswerText(item);
          const itemIsBn = item.lang === 'bn';

          return (
            <details
              key={item.id}
              id={item.id}
              lang={item.lang}
              className="group bg-white open:bg-zinc-50/70 transition-colors"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 cursor-pointer text-zinc-900 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700">
                <span className="text-sm sm:text-base font-bold leading-snug text-zinc-900">
                  {item.question}
                </span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className="text-zinc-600 shrink-0 transition-transform duration-150 group-open:rotate-180 group-open:text-emerald-800"
                />
              </summary>

              <div className="px-4 sm:px-5 pb-4 pt-1 space-y-3 border-t border-zinc-100">
                {/* Exact plain-text answer matching FAQPage JSON-LD verbatim */}
                <p className="text-sm text-zinc-800 leading-relaxed">
                  {exactAnswerText}
                </p>

                {/* Metadata Footer: Visible Last Reviewed Date + Calculator Anchor + Deep Link */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-zinc-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono tabular-nums font-semibold text-zinc-700">
                      {itemIsBn
                        ? `সর্বশেষ পর্যালোচনা: ${item.lastReviewed}`
                        : `Last reviewed: ${item.lastReviewed}`}
                    </span>
                    {item.calculatorTargetTab && item.calculatorLinkLabel && (
                      <a
                        href={item.calculatorAnchor || '#'}
                        onClick={(e) => {
                          if (onNavigateTab && item.calculatorTargetTab) {
                            e.preventDefault();
                            onNavigateTab(item.calculatorTargetTab);
                          }
                        }}
                        className="inline-flex items-center gap-1 min-h-[44px] px-2.5 text-emerald-800 hover:text-emerald-950 font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-700 rounded-lg"
                      >
                        <span>{item.calculatorLinkLabel}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => copyDeepLink(item)}
                    aria-label={
                      itemIsBn
                        ? `এই প্রশ্নের সরাসরি লিংক কপি করুন: ${item.question}`
                        : `Copy direct link to: ${item.question}`
                    }
                    className="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-lg text-zinc-700 hover:text-zinc-950 hover:bg-zinc-200/60 font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check size={13} className="text-emerald-700" />
                        <span>{itemIsBn ? 'লিংক কপি হয়েছে' : 'Link copied'}</span>
                      </>
                    ) : (
                      <>
                        <Link2 size={13} aria-hidden="true" />
                        <span>{itemIsBn ? 'সরাসরি লিংক' : 'Deep link'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </details>
          );
        })}
      </div>

      {/* Lazy-reveal for long lists */}
      {filteredItems.length > visibleCount && (
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + 8)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-bold text-zinc-900 cursor-pointer transition-colors"
          >
            {isBn
              ? `আরও প্রশ্ন দেখুন (${filteredItems.length - visibleCount}টি বাকি)`
              : `Show more FAQs (${filteredItems.length - visibleCount} remaining)`}
          </button>
        </div>
      )}
    </section>
  );
}
