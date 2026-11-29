import { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { OutlineDrawer } from './components/OutlineDrawer';
import { PdfViewer } from './components/PdfViewer';
import { IndexGallery } from './components/IndexGallery';
import { ChatPanel } from './components/ChatPanel';
import { ARCH_FIGURES, PROFILE } from './data/resumeData';

export function App() {
  const [activeTab, setActiveTab] = useState<'pdf' | 'index'>('pdf');
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeCiteId, setActiveCiteId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<{
    text: string;
    snippet?: string;
    nonce: number;
  } | null>(null);

  const pdfScrollRef = useRef<HTMLDivElement>(null);

  // Subtle tab-blur easter egg inspired by X thread
  useEffect(() => {
    const defaultTitle = `${PROFILE.name} — 交互式简历`;
    const awayTitle = `${PROFILE.name} · 哎，500W 单元格的坑还没看呢`;
    document.title = defaultTitle;
    const onVisibilityChange = () => {
      document.title = document.hidden ? awayTitle : defaultTitle;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const jumpToCite = (citeId: string, page?: number) => {
    setActiveTab('pdf');
    if (page) setCurrentPage(page);

    setTimeout(() => {
      const target = document.querySelector(`[data-cite-id="${citeId}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setActiveCiteId(null);
        requestAnimationFrame(() => {
          setActiveCiteId(citeId);
        });
        setTimeout(() => {
          setActiveCiteId((curr) => (curr === citeId ? null : curr));
        }, 2500);
      }
    }, 60);
  };

  const jumpToPage = (page: number) => {
    setActiveTab('pdf');
    setCurrentPage(page);
    setTimeout(() => {
      const target = document.querySelector(`[data-page="${page}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleAskSelection = (snippet: string) => {
    setChatOpen(true);
    setPendingPrompt({
      text: `请帮我展开讲讲简历里这段经历的技术细节：「${snippet.slice(0, 60)}${snippet.length > 60 ? '…' : ''}」`,
      snippet,
      nonce: Date.now(),
    });
  };

  const handleAskFromIndex = (prompt: string) => {
    setChatOpen(true);
    setPendingPrompt({
      text: prompt,
      nonce: Date.now(),
    });
  };

  // Dynamic outer shell width matching driceroland.com
  const shellMaxWidth = chatOpen
    ? 'max-w-[1240px]'
    : activeTab === 'index'
      ? 'max-w-[1180px]'
      : 'max-w-[900px]';

  return (
    <div className="print-shell flex h-dvh w-full items-center justify-center bg-white p-2 sm:p-5">
      <div
        className={`print-shell flex h-full max-h-[920px] w-full flex-col rounded-[22px] border border-black/[0.07] bg-[#f4f4f4] p-2.5 transition-[max-width] duration-300 ease-out ${shellMaxWidth}`}
      >
        <TopBar
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            if (tab === 'index') setOutlineOpen(false);
          }}
          outlineOpen={outlineOpen}
          onToggleOutline={() => setOutlineOpen((v) => !v)}
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((v) => !v)}
          figureCount={ARCH_FIGURES.length}
        />

        {/* Inner white viewport frame */}
        <div className="print-shell relative flex flex-1 overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          <OutlineDrawer
            open={outlineOpen && activeTab === 'pdf'}
            currentPage={currentPage}
            onClose={() => setOutlineOpen(false)}
            onJumpToCite={(citeId, page) => jumpToCite(citeId, page)}
            onJumpToPage={jumpToPage}
          />

          <main className="flex flex-1 flex-col overflow-hidden">
            {activeTab === 'pdf' ? (
              <PdfViewer
                activeCiteId={activeCiteId}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onAskSelection={handleAskSelection}
                scrollContainerRef={pdfScrollRef}
              />
            ) : (
              <IndexGallery
                onJumpToPdfCite={(citeId) => jumpToCite(citeId)}
                onAskAiAboutFigure={handleAskFromIndex}
              />
            )}
          </main>

          <ChatPanel
            open={chatOpen}
            onClose={() => setChatOpen(false)}
            onJumpToCite={(citeId, page) => jumpToCite(citeId, page)}
            pendingPrompt={pendingPrompt}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
