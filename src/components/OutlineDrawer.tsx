import React, { useState } from 'react';
import { X } from 'lucide-react';
import { OUTLINE_ITEMS, PROFILE } from '../data/resumeData';

interface OutlineDrawerProps {
  open: boolean;
  currentPage: number;
  onClose: () => void;
  onJumpToCite: (citeId: string, page: number) => void;
  onJumpToPage: (page: number) => void;
}

export const OutlineDrawer: React.FC<OutlineDrawerProps> = ({
  open,
  currentPage,
  onClose,
  onJumpToCite,
  onJumpToPage,
}) => {
  const [mode, setMode] = useState<'outline' | 'pages'>('outline');

  if (!open) return null;

  return (
    <aside
      aria-label="简历目录大纲"
      className="no-print absolute inset-y-0 left-0 z-30 flex w-[256px] flex-col border-r border-black/[0.07] bg-white/92 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-black/[0.06] px-3 py-2.5">
        <div className="flex items-center gap-1 rounded-lg bg-black/[0.045] p-0.5">
          <button
            type="button"
            onClick={() => setMode('outline')}
            className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all ${
              mode === 'outline'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            目录
          </button>
          <button
            type="button"
            onClick={() => setMode('pages')}
            className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-all ${
              mode === 'pages'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            缩略图
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="关闭目录"
          className="rounded-lg p-1 text-neutral-400 hover:bg-black/[0.05] hover:text-neutral-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="bare-scroll flex-1 overflow-y-auto p-3">
        {mode === 'outline' ? (
          <ul className="space-y-1">
            {OUTLINE_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToCite(item.citeId, item.page);
                    onClose();
                  }}
                  className="group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12.5px] text-neutral-700 transition-colors hover:bg-black/[0.045] hover:text-neutral-900"
                >
                  <span className="truncate pr-2">{item.title}</span>
                  <span className="shrink-0 font-mono text-[11px] text-neutral-400 group-hover:text-neutral-600">
                    {item.page}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="space-y-4 px-2 py-1">
            {[
              {
                page: 1,
                label: '第 1 页 · 概览 / AppFlowy / Shopee',
                lines: [PROFILE.name, '核心技术栈', 'AppFlowy · AppFlowy-Web', 'Shopee Merchant Service'],
              },
              {
                page: 2,
                label: '第 2 页 · 飞书 / 早期经历 / 教育',
                lines: ['字节跳动 · 飞书文档 DocX', '飞书表格 Sheet 500W 优化', '早期工作经历', PROFILE.education.school || '教育经历'],
              },
            ].map((thumb) => {
              const active = currentPage === thumb.page;
              return (
                <button
                  key={thumb.page}
                  type="button"
                  onClick={() => {
                    onJumpToPage(thumb.page);
                    onClose();
                  }}
                  className="group flex w-full flex-col items-center gap-1.5 text-left"
                >
                  <div
                    className={`w-full rounded-[4px] border bg-white p-3 transition-all ${
                      active
                        ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                        : 'border-black/10 group-hover:border-neutral-400'
                    }`}
                  >
                    <div className="mb-2 h-1.5 w-12 rounded-full bg-neutral-800" />
                    <div className="space-y-1.5">
                      {thumb.lines.map((line) => (
                        <div key={line} className="flex items-center gap-1.5">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-neutral-300" />
                          <span className="truncate font-ui text-[9.5px] text-neutral-500">
                            {line}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className="font-ui text-[11px] text-neutral-500">{thumb.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
