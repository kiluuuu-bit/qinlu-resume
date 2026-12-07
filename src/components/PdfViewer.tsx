import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, Printer, Sparkles, ChevronDown, X } from 'lucide-react';
import { PROFILE, SKILL_GROUPS } from '../data/resumeData';

const PRINT_PHONE_STORAGE_KEY = 'resume_print_phone';

function readStoredPrintPhone(): string {
  try {
    return localStorage.getItem(PRINT_PHONE_STORAGE_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

interface PdfViewerProps {
  activeCiteId: string | null;
  currentPage: number;
  onPageChange: (page: number) => void;
  onAskSelection: (snippet: string) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
}

const ZOOM_PRESETS = [
  { label: '适合宽度', value: 'fit' as const },
  { label: '75%', value: 0.75 },
  { label: '100%', value: 1 },
  { label: '115%', value: 1.15 },
  { label: '130%', value: 1.3 },
];

export const PdfViewer: React.FC<PdfViewerProps> = ({
  activeCiteId,
  currentPage,
  onPageChange,
  onAskSelection,
  scrollContainerRef,
}) => {
  const [zoom, setZoom] = useState<'fit' | number>('fit');
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false);
  const [activePrintPhone, setActivePrintPhone] = useState<string>(
    () => PROFILE.phone || readStoredPrintPhone()
  );
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState<string>(
    () => PROFILE.phone || readStoredPrintPhone()
  );
  const [rememberPhone, setRememberPhone] = useState(true);
  const [selectionPill, setSelectionPill] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  const page1Ref = useRef<HTMLElement>(null);
  const page2Ref = useRef<HTMLElement>(null);
  const paperWrapperRef = useRef<HTMLDivElement>(null);

  // Track visible page on scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const p2 = page2Ref.current;
      if (!p2) return;
      const containerRect = container.getBoundingClientRect();
      const p2Rect = p2.getBoundingClientRect();
      if (p2Rect.top - containerRect.top < containerRect.height * 0.45) {
        onPageChange(2);
      } else {
        onPageChange(1);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [onPageChange, scrollContainerRef]);

  // Text selection Ask-AI floating pill
  useEffect(() => {
    const handleMouseUp = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setSelectionPill(null);
        return;
      }
      const text = sel.toString().trim();
      if (text.length < 5 || !paperWrapperRef.current?.contains(sel.anchorNode)) {
        setSelectionPill(null);
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const containerRect = scrollContainerRef.current?.getBoundingClientRect();
      if (!containerRect) return;

      setSelectionPill({
        text: text.slice(0, 160),
        x: Math.min(Math.max(rect.left + rect.width / 2, containerRect.left + 85), containerRect.right - 85),
        y: Math.max(rect.top - 40, containerRect.top + 8),
      });
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [scrollContainerRef]);

  const jumpToPage = (page: number) => {
    const target = page === 1 ? page1Ref.current : page2Ref.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onPageChange(page);
  };

  const stepZoom = (delta: number) => {
    const current = zoom === 'fit' ? 1 : zoom;
    const next = Math.min(1.4, Math.max(0.7, Number((current + delta).toFixed(2))));
    setZoom(next);
  };

  const scaleStyle: React.CSSProperties =
    zoom === 'fit'
      ? {}
      : {
          transform: `scale(${zoom})`,
          transformOrigin: 'top center',
        };

  const citeClass = (id: string) =>
    activeCiteId === id ? 'cite-highlight px-1.5 -mx-1.5 transition-colors' : 'transition-colors';

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* Selection Ask-AI Floating Pill */}
      {selectionPill && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const snippet = selectionPill.text;
            setSelectionPill(null);
            window.getSelection()?.removeAllRanges();
            onAskSelection(snippet);
          }}
          style={{
            position: 'fixed',
            left: `${selectionPill.x}px`,
            top: `${selectionPill.y}px`,
            transform: 'translateX(-50%)',
          }}
          className="no-print z-40 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3 py-1.5 font-ui text-[11.5px] font-medium text-white shadow-lg ring-1 ring-black/10 transition-transform hover:scale-[1.03]"
        >
          <Sparkles className="h-3 w-3 text-amber-300" />
          <span>问 AI 这段经历</span>
        </button>
      )}

      {/* Scrollable paper canvas */}
      <div
        ref={scrollContainerRef}
        className="bare-scroll print-canvas flex-1 overflow-y-auto bg-[#f4f4f4] px-3 py-5 sm:px-6 sm:py-7"
      >
        <div
          ref={paperWrapperRef}
          style={scaleStyle}
          className="mx-auto flex max-w-[740px] flex-col items-center gap-5 pb-16"
        >
          {/* PAGE 1 */}
          <article
            ref={page1Ref}
            data-page="1"
            className="print-sheet w-full rounded-[3px] bg-white px-6 pb-8 pt-6 font-doc text-[14px] leading-[1.62] text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,0.14),0_0_0_1px_rgba(0,0,0,0.04)] sm:px-10 sm:pb-10 sm:pt-8"
          >
            {/* Running header */}
            <div className="mb-4 flex items-center justify-between border-b border-black/[0.06] pb-2 font-ui text-[11px] text-neutral-400">
              <span>{PROFILE.name} · 个人履历</span>
              <span className="font-mono">1</span>
            </div>

            {/* Name & Contact (NO job title per user request) */}
            <header className="mb-4">
              <h1 className="font-doc text-[24px] font-bold tracking-tight text-neutral-950">
                {PROFILE.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-ui text-[12px] text-neutral-600">
                {activePrintPhone && (
                  <span className="print-only-inline-flex">
                    <span>{activePrintPhone}</span>
                    {(PROFILE.email || (PROFILE.githubUrl && PROFILE.githubLabel)) && (
                      <span className="text-neutral-300">·</span>
                    )}
                  </span>
                )}
                {PROFILE.email && (
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="underline decoration-neutral-300 underline-offset-2 hover:text-neutral-950"
                  >
                    {PROFILE.email}
                  </a>
                )}
                {PROFILE.githubUrl && PROFILE.githubLabel && (
                  <>
                    {PROFILE.email && <span className="text-neutral-300">·</span>}
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11.5px] underline decoration-neutral-300 underline-offset-2 hover:text-neutral-950"
                    >
                      GitHub: {PROFILE.githubLabel}
                    </a>
                  </>
                )}
              </div>
              <p className="mt-2.5 text-[13.5px] leading-[1.6] text-neutral-700">
                {PROFILE.summary}
              </p>
            </header>

            {/* Core Tech Stack */}
            <section className="mb-5">
              <h2 className="mb-2 border-b border-neutral-200 pb-1 font-ui text-[12px] font-semibold tracking-wider text-neutral-500">
                核心技术栈
              </h2>
              <ul className="space-y-1 text-[13px] leading-[1.55]">
                {SKILL_GROUPS.map((group) => (
                  <li key={group.citeId} data-cite-id={group.citeId} className={citeClass(group.citeId)}>
                    <span className="font-semibold text-neutral-950">{group.label}：</span>
                    <span className="text-neutral-700">{group.items}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Work Experience - AppFlowy & Shopee */}
            <section>
              <h2 className="mb-2.5 border-b border-neutral-200 pb-1 font-ui text-[12px] font-semibold tracking-wider text-neutral-500">
                工作经历
              </h2>

              {/* AppFlowy */}
              <div className="mb-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-bold text-neutral-950">
                    AppFlowy Pte. Ltd.（新加坡 · 开源 AI 协同工作空间）
                    <span className="ml-1.5 font-normal text-neutral-600">
                      | 资深前端工程师（Web 端负责人）
                    </span>
                  </h3>
                  <span className="font-mono text-[11.5px] text-neutral-500">2023.03 – 2025.11</span>
                </div>
                <p className="mt-1 font-ui text-[12px] leading-[1.5] text-neutral-500">
                  全球头部开源 Notion 替代方案（GitHub 主仓库 75k+ Stars）。独立负责整个 Web 产品线（开源仓库{' '}
                  <a
                    href="https://github.com/AppFlowy-IO/AppFlowy-Web"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-neutral-700 underline decoration-neutral-300 underline-offset-2 hover:text-neutral-950"
                  >
                    AppFlowy-IO/AppFlowy-Web
                  </a>
                  ）从 0 到 1 的架构设计、核心功能研发、交互打磨与工程演进。
                </p>

                <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.56]">
                  <li data-cite-id="appflowy-editor" className={citeClass('appflowy-editor')}>
                    <span className="font-semibold text-neutral-950">富文本编辑器核心架构设计（核心代表作）：</span>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-neutral-700">
                      <li>
                        基于 <span className="font-medium text-neutral-900">Slate.js + Yjs</span> 自研{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">slate-yjs</code>{' '}
                        双向协同适配层，精准对齐 AppFlowy-Collab 原生 Rust/Flutter 端{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">Y.Doc</code> 模型（
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">blocks</code> Y.Map、
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">children_map</code>、
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">text_map</code> +{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">quill-delta</code>
                        ），实现 Slate Ops 与 YEvent 双向编译、批量刷新、删先于增/父先于子变更排序与文档切换选区容错；基于{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">Y.UndoManager</code> 与{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">RelativeRange</code>{' '}
                        实现协同撤销重做与光标还原。
                      </li>
                      <li>
                        设计可扩展插件管线（
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">
                          withYjs → withYHistory → withReact → withPlugins
                        </code>
                        ）与 <span className="font-medium text-neutral-900">29 类 Block 组件体系</span>（代码高亮、KaTeX、Mermaid、多栏、子页面、嵌入式数据库、PDF/音视频及 AI 会议块），集成单块级{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">ErrorBoundary</code>、Pragmatic DnD 拖拽与远端 Awareness 多人光标。
                      </li>
                      <li>
                        拆分全量协同态 <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">CollaborativeEditor</code> 与轻量静态态{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">StaticEditor</code>（配合{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">readSummary</code> 摘要切片与{' '}
                        <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">lazy</code> Overlay），兼顾编辑流畅度与公开站点首屏性能。
                      </li>
                    </ul>
                  </li>

                  <li data-cite-id="appflowy-ai" className={citeClass('appflowy-ai')}>
                    <span className="font-semibold text-neutral-950">AI Workspace 交互体系落地：</span>
                    <span className="text-neutral-700">
                      主导 Web 端 AI 交互，实现 AI Chat 抽屉、按工作空间与文档子树过滤的{' '}
                      <span className="font-medium text-neutral-900">Scoped RAG 上下文引用</span>、基于{' '}
                      <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">ReadableStream</code> 的流式 JSON 实时渲染、编辑器选区浮窗{' '}
                      <span className="font-medium text-neutral-900">Inline AI 写作助手</span>，以及 AI 会议纪要与数据库行级 AI 总结/翻译交互。
                    </span>
                  </li>

                  <li data-cite-id="appflowy-workspace" className={citeClass('appflowy-workspace')}>
                    <span className="font-semibold text-neutral-950">企业级工作空间与本地优先架构：</span>
                    <span className="text-neutral-700">
                      建立「数据获取（REST / GoTrue / WebSocket）→ 数据处理（Yjs +{' '}
                      <code className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">y-indexeddb</code> + Dexie 离线同步）→ 视图渲染」三层解耦架构；独立支撑多视图数据库（Grid / Board / Gallery / Calendar / Timeline / Dashboard，结合虚拟滚动）、页面公开发布（Publish）、行内/全局评论及 Vite + Jest / Playwright 质量体系。
                    </span>
                  </li>
                </ul>
              </div>

              {/* Shopee */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-bold text-neutral-950">
                    深圳虾皮信息科技有限公司（Shopee）· Merchant Service
                    <span className="ml-1.5 font-normal text-neutral-600">| 前端工程师</span>
                  </h3>
                  <span className="font-mono text-[11.5px] text-neutral-500">2021.06 – 2022.11</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] leading-[1.55] text-neutral-700">
                  <li data-cite-id="shopee-perf" className={citeClass('shopee-perf')}>
                    <span className="font-semibold text-neutral-950">首屏性能体系化攻坚：</span>
                    负责商家服务平台核心架构与技术方案评审；设计并落地 Webpack 分包压缩、Service Worker 缓存及 SSR/SSG 模板预加载方案，
                    <span className="font-semibold text-neutral-950">白屏时间降低 70%</span>，并将优化策略封装为通用性能工具赋能多个兄弟团队。
                  </li>
                  <li data-cite-id="shopee-qiankun" className={citeClass('shopee-qiankun')}>
                    <span className="font-semibold text-neutral-950">微前端深度改造与多区域治理：</span>
                    主导接入 <span className="font-medium text-neutral-900">Qiankun</span> 微前端框架，创新支持「页面 + 弹框」双接入模式并攻克底层沙箱隔离不彻底顽疾；设计开关驱动的多市场组件配置隔离方案，彻底阻断跨市场上下文侵入；升级发布平台实现纵向模板灰度下发与秒级回滚。
                  </li>
                </ul>
              </div>
            </section>
          </article>

          {/* PAGE 2 */}
          <article
            ref={page2Ref}
            data-page="2"
            className="print-sheet w-full rounded-[3px] bg-white px-6 pb-8 pt-6 font-doc text-[14px] leading-[1.62] text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,0.14),0_0_0_1px_rgba(0,0,0,0.04)] sm:px-10 sm:pb-10 sm:pt-8"
          >
            {/* Running header */}
            <div className="mb-5 flex items-center justify-between border-b border-black/[0.06] pb-2 font-ui text-[11px] text-neutral-400">
              <span>{PROFILE.name} · 个人履历</span>
              <span className="font-mono">2</span>
            </div>

            {/* ByteDance Lark */}
            <section className="mb-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-bold text-neutral-950">
                  字节跳动 · 飞书（Lark）文档 & 表格（Creation Content Management）
                  <span className="ml-1.5 font-normal text-neutral-600">| 前端工程师</span>
                </h3>
                <span className="font-mono text-[11.5px] text-neutral-500">2018.04 – 2021.05</span>
              </div>

              <ul className="mt-2.5 space-y-2.5 text-[13px] leading-[1.58]">
                <li data-cite-id="feishu-doc" className={citeClass('feishu-doc')}>
                  <span className="font-semibold text-neutral-950">飞书文档（Doc / DocX）架构升级与性能：</span>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-neutral-700">
                    <li>
                      深度参与在线协同文档从 Etherpad 演进至基于 Block 的{' '}
                      <span className="font-medium text-neutral-900">Doc 2.0（DocX）</span> 架构设计（数据结构、模块化拆分、Block 架构与选区实现）。
                    </li>
                    <li>
                      主导文档 SSR 方案设计与接入，<span className="font-semibold text-neutral-950">首屏打开耗时降低 80%</span>；
                      <span className="font-semibold text-neutral-950">移动端冷启动包体积缩减 60%</span>；解决超大文档编辑卡顿与滚动评论掉帧问题。
                    </li>
                    <li>
                      交付 Reminder、文件卡片、翻译、Doc 嵌入 Lark 及插入多维表格（Bitable Block）等核心产品形态特性。
                    </li>
                  </ul>
                </li>

                <li data-cite-id="feishu-sheet" className={citeClass('feishu-sheet')}>
                  <span className="font-semibold text-neutral-950">飞书表格（Sheet）超大规模性能与 SDK 建设：</span>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-neutral-700">
                    <li>
                      优化首屏包体积与关键加载链路，<span className="font-semibold text-neutral-950">TTV 从 2.2s 降至 1.8s</span> 并建立包体积监控防线。
                    </li>
                    <li>
                      攻克超大规模表格拖拽性能瓶颈：<span className="font-semibold text-neutral-950">200W 单元格拖拽行列耗时从 11s 优化至 3s（-73%），500W 单元格彻底消除卡死并压缩至 10s 内</span>。
                    </li>
                    <li>
                      完成表格内存剖析治理并输出分析报告，<span className="font-semibold text-neutral-950">内存占用降低 30%</span>；参与 Sheet SDK 模块划分与数据层抽象，并在新引擎机制下落地图片、Mention、行高测量计算等核心功能。
                    </li>
                  </ul>
                </li>
              </ul>
            </section>

            {/* Early Experience */}
            <section data-cite-id="early-exp" className={`mb-6 ${citeClass('early-exp')}`}>
              <h2 className="mb-2 border-b border-neutral-200 pb-1 font-ui text-[12px] font-semibold tracking-wider text-neutral-500">
                早期工作经历（2015.07 – 2018.03）
              </h2>
              <ul className="space-y-1.5 text-[13px] leading-[1.55] text-neutral-700">
                <li>
                  <span className="font-semibold text-neutral-900">任子行信息科技有限公司</span>
                  <span className="ml-2 font-mono text-[11.5px] text-neutral-500">2017.03 – 2018.03</span>
                  <span> · 负责百度地图 API 定位展示及基于 D3.js 的数据可视化图表研发。</span>
                </li>
                <li>
                  <span className="font-semibold text-neutral-900">车当信息科技有限公司</span>
                  <span className="ml-2 font-mono text-[11.5px] text-neutral-500">2016.03 – 2016.11</span>
                  <span> · 负责车辆信息 H5（登录/上报/查看）及 PC 管理后台前端开发。</span>
                </li>
                <li>
                  <span className="font-semibold text-neutral-900">萌萌学车信息科技有限公司</span>
                  <span className="ml-2 font-mono text-[11.5px] text-neutral-500">2015.07 – 2016.01</span>
                  <span> · 使用 Ruby on Rails 参与前后端日常业务迭代。</span>
                </li>
              </ul>
            </section>

            {/* Education */}
            {(PROFILE.education.school || PROFILE.education.major || PROFILE.education.period) && (
              <section data-cite-id="edu-hnu" className={citeClass('edu-hnu')}>
                <h2 className="mb-2 border-b border-neutral-200 pb-1 font-ui text-[12px] font-semibold tracking-wider text-neutral-500">
                  教育经历
                </h2>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13.5px]">
                  <div>
                    <span className="font-bold text-neutral-950">{PROFILE.education.school}</span>
                    {PROFILE.education.major && (
                      <span className="ml-2 text-neutral-700">{PROFILE.education.major}</span>
                    )}
                  </div>
                  {PROFILE.education.period && (
                    <span className="font-mono text-[11.5px] text-neutral-500">
                      {PROFILE.education.period}
                    </span>
                  )}
                </div>
              </section>
            )}
          </article>
        </div>
      </div>

      {/* Bottom Floating Pill Control Bar (matches driceroland.com) */}
      <div className="no-print pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
        <div className="pointer-events-auto relative flex items-center gap-1 rounded-2xl border border-black/[0.08] bg-white/90 px-2 py-1 font-ui text-[12px] text-neutral-700 shadow-[0_4px_20px_rgba(0,0,0,0.08)] backdrop-blur-xl">
          {/* Page indicator */}
          <button
            type="button"
            onClick={() => jumpToPage(1)}
            disabled={currentPage <= 1}
            aria-label="上一页"
            className="rounded-lg p-1 text-neutral-500 transition-colors hover:bg-black/[0.05] hover:text-neutral-900 disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-1 font-mono text-[11.5px] text-neutral-600">
            {currentPage} / 2
          </span>
          <button
            type="button"
            onClick={() => jumpToPage(2)}
            disabled={currentPage >= 2}
            aria-label="下一页"
            className="rounded-lg p-1 text-neutral-500 transition-colors hover:bg-black/[0.05] hover:text-neutral-900 disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-3.5 w-px bg-black/[0.08]" />

          {/* Zoom controls */}
          <button
            type="button"
            onClick={() => stepZoom(-0.1)}
            aria-label="缩小"
            className="rounded-lg p-1 text-neutral-500 transition-colors hover:bg-black/[0.05] hover:text-neutral-900"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setZoomMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-neutral-700 hover:bg-black/[0.05]"
            >
              <span>{zoom === 'fit' ? '适合宽度' : `${Math.round(zoom * 100)}%`}</span>
              <ChevronDown className="h-3 w-3 text-neutral-400" />
            </button>
            {zoomMenuOpen && (
              <div className="absolute bottom-full left-1/2 mb-2 w-28 -translate-x-1/2 rounded-xl border border-black/[0.08] bg-white p-1 shadow-lg">
                {ZOOM_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setZoom(preset.value);
                      setZoomMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11.5px] ${
                      zoom === preset.value
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-700 hover:bg-black/[0.05]'
                    }`}
                  >
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => stepZoom(0.1)}
            aria-label="放大"
            className="rounded-lg p-1 text-neutral-500 transition-colors hover:bg-black/[0.05] hover:text-neutral-900"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-3.5 w-px bg-black/[0.08]" />

          {/* Print / Export PDF */}
          <button
            type="button"
            onClick={() => {
              setPhoneInput(activePrintPhone);
              setPrintModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-black/[0.05] hover:text-neutral-950"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">打印 / 导出 PDF</span>
          </button>
        </div>
      </div>

      {/* Pre-Print Phone Insertion Modal */}
      {printModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="导出 PDF 设置"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setPrintModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = phoneInput.trim();
              try {
                if (rememberPhone && trimmed) {
                  localStorage.setItem(PRINT_PHONE_STORAGE_KEY, trimmed);
                } else {
                  localStorage.removeItem(PRINT_PHONE_STORAGE_KEY);
                }
              } catch {
                // Ignore storage quota / privacy mode errors
              }
              setActivePrintPhone(trimmed);
              setPrintModalOpen(false);
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  window.print();
                });
              });
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-2xl border border-black/[0.08] bg-white p-5 font-ui shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-semibold text-neutral-900">导出 PDF 设置</h2>
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                aria-label="关闭弹窗"
                className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1.5 text-[12px] leading-[1.55] text-neutral-500">
              公开网页与代码仓库不含手机号，仅在你打印/导出 PDF 时临时插入。
            </p>

            <label className="mt-3.5 block">
              <span className="text-[12px] font-medium text-neutral-700">联系手机（可选）</span>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                aria-label="导出 PDF 附带的联系手机"
                placeholder="输入联系手机（仅出现在导出的 PDF 中，留空则不显示）"
                autoFocus
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3 py-2 font-mono text-[12.5px] text-neutral-900 placeholder:font-ui placeholder:text-[11.5px] placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
            </label>

            <label className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-neutral-600">
              <input
                type="checkbox"
                checked={rememberPhone}
                onChange={(e) => setRememberPhone(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-0"
              />
              <span>记住在当前浏览器本地（仅存 localStorage，不上传服务器）</span>
            </label>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="rounded-xl border border-black/10 bg-white px-3.5 py-1.5 text-[12px] font-medium text-neutral-700 hover:bg-neutral-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-1.5 text-[12px] font-medium text-white hover:bg-neutral-800"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>确认并导出 PDF</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
