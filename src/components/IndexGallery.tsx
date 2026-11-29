import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { ARCH_FIGURES, ArchFigure, PROFILE } from '../data/resumeData';
import { ArchDiagram } from './ArchDiagrams';

interface IndexGalleryProps {
  onJumpToPdfCite: (citeId: string) => void;
  onAskAiAboutFigure: (prompt: string) => void;
}

export const IndexGallery: React.FC<IndexGalleryProps> = ({
  onJumpToPdfCite,
  onAskAiAboutFigure,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeFigure: ArchFigure | null =
    selectedIndex !== null ? ARCH_FIGURES[selectedIndex] : null;

  return (
    <div className="bare-scroll flex-1 overflow-y-auto bg-white px-5 py-7 sm:px-10 sm:py-9">
      <div className="mx-auto max-w-[1040px]">
        {/* Editorial Header matching driceroland.com */}
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3 border-b border-black/[0.06] pb-4">
          <div>
            <h1 className="font-doc text-[20px] font-semibold tracking-tight text-neutral-900">
              核心工程架构索引（Index of Figures）
            </h1>
            <p className="mt-1 font-ui text-[12.5px] text-neutral-500">
              点击任意架构图可放大查看细节，或直接向 AI 追问实现取舍
            </p>
          </div>
          <span className="font-mono text-[12px] text-neutral-400">
            {PROFILE.name} · {ARCH_FIGURES.length} figures
          </span>
        </div>

        {/* 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-9 md:grid-cols-2">
          {ARCH_FIGURES.map((fig, idx) => (
            <figure
              key={fig.id}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="rise-in group flex flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-black/[0.07] bg-[#f5f4f0] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-black/20 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
              >
                <ArchDiagram figureId={fig.id} />
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/90 px-2.5 py-1 font-ui text-[11px] font-medium text-neutral-700 opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100">
                  点击放大详览
                </span>
              </button>

              <figcaption className="mt-2.5 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 font-doc text-[14.5px] font-semibold text-neutral-900">
                    <span className="font-mono text-[11.5px] font-normal text-neutral-400">
                      fig. {fig.figNumber}
                    </span>
                    <span>{fig.title}</span>
                  </div>
                  <p className="mt-0.5 font-ui text-[12px] text-neutral-500">
                    {fig.subtitle}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10.5px] text-neutral-600">
                  {fig.company.split(' ')[0]}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeFigure && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFigure.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[12px] text-neutral-400">
                  fig. {activeFigure.figNumber} / {ARCH_FIGURES.length}
                </span>
                <span className="text-neutral-300">·</span>
                <h2 className="font-doc text-[15px] font-semibold text-neutral-900">
                  {activeFigure.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="关闭大图"
                className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="bare-scroll overflow-y-auto p-5 sm:p-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-black/[0.07] bg-[#f5f4f0]">
                <ArchDiagram figureId={activeFigure.id} />

                <button
                  type="button"
                  aria-label="上一张架构图"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex - 1 + ARCH_FIGURES.length) % ARCH_FIGURES.length
                    )
                  }
                  className="absolute left-2.5 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-neutral-700 shadow-md backdrop-blur hover:bg-white hover:text-neutral-950 sm:inline-flex"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="下一张架构图"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % ARCH_FIGURES.length)}
                  className="absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/90 p-2 text-neutral-700 shadow-md backdrop-blur hover:bg-white hover:text-neutral-950 sm:inline-flex"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">
                <p className="font-doc text-[14px] leading-[1.65] text-neutral-800">
                  {activeFigure.summary}
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeFigure.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-lg border border-black/[0.06] bg-neutral-50 px-3 py-2 font-ui text-[12px] leading-[1.5] text-neutral-700"
                    >
                      {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-black/[0.06] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const citeId = activeFigure.citeId;
                      setSelectedIndex(null);
                      onJumpToPdfCite(citeId);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-black/10 bg-white px-3.5 py-2 font-ui text-[12.5px] font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    <span>在 PDF 原文查看</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const prompt = activeFigure.askPrompt;
                      setSelectedIndex(null);
                      onAskAiAboutFigure(prompt);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 font-ui text-[12.5px] font-medium text-white hover:bg-neutral-800"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    <span>向 AI 深挖这项架构</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
