import React from 'react';

export interface StudioSubTab {
  id: string;
  labelEn: string;
  labelBn: string;
  icon?: React.ReactNode;
}

interface UnifiedStudioShellProps {
  language: 'en' | 'bn';
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  metaTextEn?: string;
  metaTextBn?: string;
  tabs: StudioSubTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Clean single-elevation SaaS tabbed workspace container following 3_saas_dashboard design rules:
 * - Zero static pill clutter (metadata rendered as crisp unboxed text)
 * - Single-line segmented sub-tabs with whitespace-nowrap
 * - 1px hairline separation without nested card sandwiches
 */
export default function UnifiedStudioShell({
  language,
  titleEn,
  titleBn,
  subtitleEn,
  subtitleBn,
  metaTextEn,
  metaTextBn,
  tabs,
  activeTab,
  onTabChange,
  rightAction,
  children
}: UnifiedStudioShellProps) {
  const isBn = language === 'bn';

  return (
    <div className="space-y-6">
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            {(metaTextEn || metaTextBn) && (
              <p className="text-xs font-mono text-zinc-500">
                {isBn ? metaTextBn || metaTextEn : metaTextEn || metaTextBn}
              </p>
            )}
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-zinc-900">
              {isBn ? titleBn : titleEn}
            </h2>
            <p className="text-xs md:text-sm text-zinc-600 max-w-3xl leading-relaxed">
              {isBn ? subtitleBn : subtitleEn}
            </p>
          </div>
          {rightAction && <div className="shrink-0 flex items-center gap-2">{rightAction}</div>}
        </div>

        {/* Segmented Sub-Tab Navigation */}
        <div
          role="tablist"
          aria-label={isBn ? titleBn : titleEn}
          className="flex items-center gap-1 p-1 bg-zinc-100 border border-zinc-200/80 rounded-xl overflow-x-auto custom-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-emerald-900 shadow-xs border border-zinc-200/90'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/60 border border-transparent'
                }`}
              >
                {tab.icon && <span className={isActive ? 'text-emerald-600' : 'text-zinc-500'}>{tab.icon}</span>}
                <span>{isBn ? tab.labelBn : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
}
