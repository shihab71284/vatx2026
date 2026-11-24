import React from 'react';
import { CalendarClock, ExternalLink, Info, Mail, MapPin, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import {
  AUTHOR_TRUST_PLACEHOLDERS,
  SERVICE_PAGE_SEO,
  SITE_CONTACT
} from '../config/siteSeoConfig';
import type { WorkspaceId } from '../config/navigationRegistry';

/**
 * AY 2026-27 Income Tax Return Deadline Notice.
 * Placed STRICTLY BELOW the page's primary <h1> as an <h2> to maintain clean heading hierarchy.
 * Figures preserved verbatim per requirement D ([VERIFY against Finance Act 2026 and NBR guidance]).
 */
export function TaxDeadlineNotice2026({ language = 'bn' }: { language?: 'en' | 'bn' }) {
  const isBn = language === 'bn';

  return (
    <section
      id="tax-deadline-2026-27"
      lang={language}
      aria-labelledby="tax-deadline-heading"
      className="mb-6 rounded-2xl bg-[#0b3d2e] text-white border border-emerald-900/60 px-5 py-4 space-y-2"
      style={{ fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif" }}
    >
      {/* [VERIFY against Finance Act 2026 and NBR guidance] */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 id="tax-deadline-heading" className="text-base sm:text-lg font-black leading-snug flex items-center gap-2">
          <CalendarClock size={18} className="text-amber-300 shrink-0" aria-hidden="true" />
          <span>
            {isBn
              ? 'আয়কর রিটার্ন ২০২৬–২৭ — ৩১ ডিসেম্বর ২০২৬-এর মধ্যে দাখিল করুন'
              : 'Income Tax Return 2026–27 — File by 31 December 2026'}
          </span>
        </h2>
        <span className="text-[11px] font-mono tabular-nums text-emerald-200 shrink-0">
          {isBn
            ? `সর্বশেষ পর্যালোচনা: ${SITE_CONTACT.lastReviewed}`
            : `Last reviewed: ${SITE_CONTACT.lastReviewed}`}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-emerald-50 leading-relaxed">
        {isBn ? (
          <>
            <strong>৩১ ডিসেম্বর ২০২৬</strong>-এর মধ্যে রিটার্ন দাখিল করলে কোনো অতিরিক্ত কর লাগবে না।{' '}
            <strong>১ জানুয়ারি ২০২৭</strong> থেকে প্রদেয় করের <strong>২%</strong> অতিরিক্ত কর (সর্বনিম্ন ৳৩,০০০) এবং{' '}
            <strong>১ এপ্রিল ২০২৭</strong> থেকে <strong>৫%</strong> (সর্বনিম্ন ৳৫,০০০) প্রযোজ্য হবে। সাধারণ করমুক্ত আয়সীমা{' '}
            <strong>৳৪,০০,০০০</strong>। অধিকাংশ ব্যক্তি করদাতার জন্য ই-রিটার্ন দাখিল বাধ্যতামূলক — দাখিল করুন{' '}
            <a
              href="https://etaxnbr.gov.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 underline font-bold inline-flex items-center gap-0.5 hover:text-amber-200"
            >
              etaxnbr.gov.bd
              <ExternalLink size={12} aria-hidden="true" />
            </a>{' '}
            (এনবিআর অফিসিয়াল পোর্টাল)।
          </>
        ) : (
          <>
            File your return by <strong>31 December 2026</strong> and pay no additional tax. From{' '}
            <strong>1 January 2027</strong>, an additional tax of <strong>2%</strong> of the tax payable applies (minimum Tk 3,000), rising to{' '}
            <strong>5%</strong> (minimum Tk 5,000) from <strong>1 April 2027</strong>. The tax-free limit is{' '}
            <strong>Tk 400,000</strong>. e-Return filing is mandatory for most individuals — file at{' '}
            <a
              href="https://etaxnbr.gov.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 underline font-bold inline-flex items-center gap-0.5 hover:text-amber-200"
            >
              etaxnbr.gov.bd
              <ExternalLink size={12} aria-hidden="true" />
            </a>{' '}
            (NBR official portal).
          </>
        )}
      </p>

      <p className="text-[11px] text-emerald-200/90 leading-relaxed">
        {isBn
          ? 'সাধারণ তথ্য মাত্র, আনুষ্ঠানিক কর পরামর্শ নয়। তথ্যসমূহ অর্থ আইন ২০২৬ ও এনবিআর ই-রিটার্ন নির্দেশনা অনুযায়ী।'
          : 'General filing information only, not tax advice. Figures per the Finance Act 2026 and NBR e-Return guidance.'}
      </p>
    </section>
  );
}

/**
 * Quick-Answer Block for each Service Section (Requirement F & G).
 * Renders a user-phrased question, direct 2-sentence answer, and static crawler-readable calculator summary.
 */
export function ServiceQuickAnswer({
  workspace,
  language = 'bn'
}: {
  workspace: WorkspaceId;
  language?: 'en' | 'bn';
}) {
  const cfg = SERVICE_PAGE_SEO[workspace];
  if (!cfg) return null;
  const isBn = language === 'bn';

  return (
    <section
      id={cfg.anchorId}
      lang={language}
      aria-label={isBn ? 'দ্রুত উত্তর ও সারসংক্ষেপ' : 'Quick Answer & Summary'}
      className="mb-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 p-4 sm:p-5 space-y-2"
      style={{ fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif" }}
    >
      <div className="flex items-start gap-2.5">
        <Info size={16} className="text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
        <div className="space-y-1.5">
          <h2 className="text-sm sm:text-base font-black text-emerald-950 leading-snug">
            {isBn ? cfg.questionBn : cfg.questionEn}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed">
            {isBn ? cfg.answerBn : cfg.answerEn}
          </p>
          {(cfg.staticSummaryBn || cfg.staticSummaryEn) && (
            <p className="text-xs text-zinc-700 bg-white/80 border border-emerald-200/70 rounded-xl px-3 py-2 font-mono tabular-nums leading-relaxed">
              {isBn ? cfg.staticSummaryBn : cfg.staticSummaryEn}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Authorship, Review & Chittagong Local Office Trust Block (Requirements H, I, J).
 * Uses explicit bracketed placeholders — zero invented credentials.
 */
export function AuthorTrustBlock({ language = 'bn' }: { language?: 'en' | 'bn' }) {
  const isBn = language === 'bn';

  return (
    <aside
      lang={language}
      aria-label={isBn ? 'লেখক ও সম্পাদনা তথ্য' : 'Authorship & Review Information'}
      className="mt-6 rounded-2xl bg-zinc-50 border border-zinc-200 p-4 sm:p-5 space-y-3"
      style={{ fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif" }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-200">
        <div className="flex items-start gap-2.5">
          <UserCheck size={18} className="text-emerald-800 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="text-xs space-y-0.5">
            <p className="font-black text-zinc-900">
              {isBn ? 'পর্যালোচনা ও সম্পাদনা:' : 'Reviewed by:'}{' '}
              <span className="font-mono text-emerald-900">{AUTHOR_TRUST_PLACEHOLDERS.adviserName}</span>
            </p>
            <p className="text-zinc-700 font-mono">
              {AUTHOR_TRUST_PLACEHOLDERS.credentials} · {isBn ? 'নিবন্ধন নং:' : 'Reg. No:'}{' '}
              {AUTHOR_TRUST_PLACEHOLDERS.registrationNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-zinc-700 font-semibold shrink-0">
          <ShieldCheck size={15} className="text-emerald-700" aria-hidden="true" />
          <span>
            {isBn
              ? `সর্বশেষ পর্যালোচনা: ${AUTHOR_TRUST_PLACEHOLDERS.lastReviewed}`
              : `Last reviewed: ${AUTHOR_TRUST_PLACEHOLDERS.lastReviewed}`}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-700">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={13} className="text-zinc-500 shrink-0" aria-hidden="true" />
          <span>
            {isBn
              ? '১১৪, আলকরন, জিপিও, কোতোয়ালি, চট্টগ্রাম ৪০০০'
              : `${SITE_CONTACT.address.streetAddress}, ${SITE_CONTACT.address.addressLocality} ${SITE_CONTACT.address.postalCode}`}
          </span>
        </span>
        <a
          href={SITE_CONTACT.phoneTelHref}
          className="inline-flex items-center gap-1.5 font-mono font-bold text-zinc-900 hover:text-emerald-800 underline-offset-2 hover:underline"
        >
          <Phone size={13} className="text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{SITE_CONTACT.phoneInternational}</span>
        </a>
        <a
          href={`mailto:${SITE_CONTACT.email}`}
          className="inline-flex items-center gap-1.5 font-mono font-semibold text-zinc-800 hover:text-emerald-800 underline-offset-2 hover:underline"
        >
          <Mail size={13} className="text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{SITE_CONTACT.email}</span>
        </a>
      </div>
    </aside>
  );
}
