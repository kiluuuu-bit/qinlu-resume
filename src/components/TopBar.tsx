import React from 'react';
import { PanelLeft, MessageSquare, X } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

interface TopBarProps {
  activeTab: 'pdf' | 'index';
  onTabChange: (tab: 'pdf' | 'index') => void;
  outlineOpen: boolean;
  onToggleOutline: () => void;
  chatOpen: boolean;
  onToggleChat: () => void;
  figureCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onTabChange,
  outlineOpen,
  onToggleOutline,
  chatOpen,
  onToggleChat,
  figureCount,
}) => {
  return (
    <header className="no-print flex h-11 shrink-0 items-center justify-between px-1.5 pb-2 select-none">
      {/* Left: Outline toggle (PDF mode) + Mark + Filename */}
      <div className="flex min-w-0 items-center gap-2">
        {activeTab === 'pdf' && (
          <button
            type="button"
            onClick={onToggleOutline}
            aria-label="切换目录大纲"
            title="目录大纲与页面缩略图"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
              outlineOpen
                ? 'bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.05)]'
                : 'text-neutral-500 hover:bg-black/[0.04] hover:text-neutral-900'
            }`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center gap-2 pl-0.5">
          <span
            aria-hidden="true"
            className="inline-flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] bg-neutral-900 font-mono text-[10px] font-semibold tracking-tight text-white"
          >
            {PROFILE.monogram}
          </span>
          <span className="truncate font-ui text-[13px] font-medium text-neutral-700">
            {activeTab === 'pdf' ? PROFILE.pdfFilename : `index · ${figureCount} 项核心架构`}
          </span>
        </div>
      </div>

      {/* Center: Segmented PDF | Index pill */}
      <nav
        aria-label="视图切换"
        className="flex items-center rounded-[14px] bg-black/[0.045] p-0.5"
      >
        <button
          type="button"
          onClick={() => onTabChange('pdf')}
          className={`rounded-xl px-3.5 py-1 font-ui text-[12.5px] font-medium transition-all ${
            activeTab === 'pdf'
              ? 'bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)]'
              : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          PDF
        </button>
        <button
          type="button"
          onClick={() => onTabChange('index')}
          className={`rounded-xl px-3.5 py-1 font-ui text-[12.5px] font-medium transition-all ${
            activeTab === 'index'
              ? 'bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)]'
              : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Index
        </button>
      </nav>

      {/* Right: Ask AI / Chat toggle */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={onToggleChat}
          aria-label="切换 AI 对话"
          className={`inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 font-ui text-[12.5px] font-medium transition-all ${
            chatOpen
              ? 'bg-neutral-900 text-white shadow-sm'
              : 'bg-white/80 text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.05)] hover:bg-white hover:text-neutral-900'
          }`}
        >
          {chatOpen ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">收起对话</span>
            </>
          ) : (
            <>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">问 AI 简历</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
