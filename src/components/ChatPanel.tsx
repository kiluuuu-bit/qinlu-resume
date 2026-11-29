import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  GitBranch,
  RotateCcw,
  Sparkles,
  X,
  FileText,
} from 'lucide-react';
import { CitationRef, CITATION_MAP, PROFILE, STARTER_PROMPTS } from '../data/resumeData';
import { generateLocalResumeAnswer } from '../lib/localResumeAI';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  selectedSnippet?: string;
  citations?: CitationRef[];
  followUps?: string[];
  mode?: 'local' | 'gemini' | 'openai';
}

export interface ChatBranch {
  id: string;
  title: string;
  messages: ChatMessage[];
}

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
  onJumpToCite: (citeId: string, page: number) => void;
  pendingPrompt: { text: string; snippet?: string; nonce: number } | null;
}

function createMainBranch(): ChatBranch {
  return { id: 'main', title: '主线对话', messages: [] };
}

function renderSimpleMarkdown(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((seg, j) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        const inner = seg.slice(2, -2).replace(/`/g, '');
        return (
          <strong key={j} className="font-semibold text-neutral-950">
            {inner}
          </strong>
        );
      }
      if (seg.startsWith('`') && seg.endsWith('`')) {
        return (
          <code
            key={j}
            className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[11px] text-neutral-800"
          >
            {seg.slice(1, -1)}
          </code>
        );
      }
      return seg;
    });
    return (
      <React.Fragment key={i}>
        {parts}
        {i < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function inferCitationsFromText(text: string): CitationRef[] {
  const refs: CitationRef[] = [];
  const lower = text.toLowerCase();
  if (lower.includes('slate') || lower.includes('yjs') || lower.includes('编辑器')) {
    refs.push(CITATION_MAP['appflowy-editor']);
  }
  if (lower.includes('rag') || lower.includes('stream') || lower.includes('inline ai')) {
    refs.push(CITATION_MAP['appflowy-ai']);
  }
  if (lower.includes('500w') || lower.includes('200w') || lower.includes('sheet') || lower.includes('表格')) {
    refs.push(CITATION_MAP['feishu-sheet']);
  }
  if (lower.includes('docx') || lower.includes('ssr') || lower.includes('80%')) {
    refs.push(CITATION_MAP['feishu-doc']);
  }
  if (lower.includes('qiankun') || lower.includes('shopee') || lower.includes('70%')) {
    refs.push(CITATION_MAP['shopee-perf']);
  }
  return refs.slice(0, 3);
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  open,
  onClose,
  onJumpToCite,
  pendingPrompt,
}) => {
  const [branches, setBranches] = useState<ChatBranch[]>([createMainBranch()]);
  const [activeBranchId, setActiveBranchId] = useState<string>('main');
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [engineMode, setEngineMode] = useState<'local' | 'gemini' | 'openai'>('local');
  const [modelName, setModelName] = useState<string>('');

  const listEndRef = useRef<HTMLDivElement>(null);
  const lastHandledNonceRef = useRef<number>(0);

  const activeBranch =
    branches.find((b) => b.id === activeBranchId) ?? branches[0];

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeBranch.messages.length, isStreaming]);

  const sendMessage = async (text: string, snippet?: string, targetBranchId?: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const branchId = targetBranchId ?? activeBranchId;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      selectedSnippet: snippet,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    };

    const existingMessages =
      branches.find((b) => b.id === branchId)?.messages ?? [];

    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId
          ? { ...b, messages: [...b.messages, userMsg, placeholderMsg] }
          : b
      )
    );
    setInput('');
    setIsStreaming(true);

    let finalAnswer = '';
    let finalCitations: CitationRef[] = [];
    let finalFollowUps: string[] = [];
    let finalMode: 'local' | 'gemini' | 'openai' = 'local';
    let finalModelName = '';

    const chatApiUrl =
      (import.meta.env.VITE_CHAT_API_URL as string | undefined)?.trim() || '/api/chat';
    const isPlainViteDev =
      (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') &&
      window.location.port === '5173';
    const isBareGitHubPages =
      window.location.hostname.endsWith('.github.io') && chatApiUrl === '/api/chat';
    const shouldUseLocalOnly = isPlainViteDev || isBareGitHubPages;
    if (!shouldUseLocalOnly) {
      try {
        const res = await fetch(chatApiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...existingMessages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            selectedSnippet: snippet,
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            fallback?: boolean;
            mode?: 'local' | 'gemini' | 'openai';
            model?: string;
            answer?: string;
          };
          if (!data.fallback && data.answer) {
            finalAnswer = data.answer;
            finalMode = data.mode ?? 'gemini';
            finalModelName = data.model ?? '';
            finalCitations = inferCitationsFromText(data.answer);
            finalFollowUps = [
              '对比她在飞书文档和 AppFlowy 的架构差异',
              '飞书表格 500W 单元格是怎么优化的？',
            ];
          }
        }
      } catch {
        // Offline or serverless unavailable -> seamlessly use built-in local resume engine
      }
    }

    if (!finalAnswer) {
      const local = generateLocalResumeAnswer(trimmed, snippet);
      finalAnswer = local.answer;
      finalCitations = local.citations;
      finalFollowUps = local.followUps;
      finalMode = 'local';
      finalModelName = '';
    }

    setEngineMode(finalMode);
    setModelName(finalModelName);

    // Smooth character-chunk streaming effect
    const step = Math.max(4, Math.ceil(finalAnswer.length / 42));
    for (let i = step; i <= finalAnswer.length + step; i += step) {
      const slice = finalAnswer.slice(0, Math.min(i, finalAnswer.length));
      setBranches((prev) =>
        prev.map((b) =>
          b.id === branchId
            ? {
                ...b,
                messages: b.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: slice } : m
                ),
              }
            : b
        )
      );
      await new Promise((r) => setTimeout(r, 18));
    }

    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId
          ? {
              ...b,
              messages: b.messages.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      content: finalAnswer,
                      citations: finalCitations,
                      followUps: finalFollowUps,
                      mode: finalMode,
                    }
                  : m
              ),
            }
          : b
      )
    );
    setIsStreaming(false);
  };

  // Triggered when user selects text in PDF or clicks "向 AI 深挖" in Index
  useEffect(() => {
    if (pendingPrompt && pendingPrompt.nonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = pendingPrompt.nonce;
      void sendMessage(pendingPrompt.text, pendingPrompt.snippet);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleForkFromMessage = (msgIndex: number) => {
    if (isStreaming) return;
    const prefix = activeBranch.messages.slice(0, msgIndex + 1);
    const branchNum = branches.length;
    const newId = `branch-${Date.now()}`;
    const newBranch: ChatBranch = {
      id: newId,
      title: `分支 ${branchNum}`,
      messages: prefix,
    };
    setBranches((prev) => [...prev, newBranch]);
    setActiveBranchId(newId);
  };

  const handleReset = () => {
    if (isStreaming) return;
    setBranches([createMainBranch()]);
    setActiveBranchId('main');
  };

  if (!open) return null;

  return (
    <aside
      aria-label="AI 简历对话"
      className="no-print absolute inset-0 z-30 flex flex-col border-l border-black/[0.07] bg-white sm:static sm:inset-auto sm:w-[370px] sm:shrink-0 lg:w-[390px]"
    >
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-ui text-[13px] font-semibold text-neutral-900">
              对话 · 审问这份简历
            </span>
            <span className="rounded-full bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
              {engineMode === 'local'
                ? '内置知识引擎'
                : engineMode === 'gemini'
                  ? modelName || 'Gemini'
                  : engineMode.toUpperCase()}
            </span>
          </div>
          <p className="truncate font-ui text-[11px] text-neutral-400">
            支持点击引用跳转原文 · 支持消息分叉追问
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title="清空对话"
            aria-label="清空对话"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="关闭对话"
            aria-label="关闭对话"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 sm:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Branch Tabs Bar (shown when forked) */}
      {branches.length > 1 && (
        <div className="bare-scroll flex items-center gap-1 overflow-x-auto border-b border-black/[0.05] bg-neutral-50/70 px-3 py-1.5">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBranchId(b.id)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 font-ui text-[11px] font-medium transition-colors ${
                b.id === activeBranchId
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-600 ring-1 ring-black/[0.06] hover:text-neutral-900'
              }`}
            >
              <GitBranch className="h-3 w-3" />
              <span>{b.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Messages Area */}
      <div className="bare-scroll flex-1 overflow-y-auto px-4 py-4">
        {activeBranch.messages.length === 0 ? (
          <div className="flex h-full flex-col justify-between">
            <div className="rounded-2xl border border-black/[0.06] bg-[#fafaf9] p-4">
              <div className="flex items-center gap-1.5 font-ui text-[12.5px] font-semibold text-neutral-900">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>你可以这样审问这份简历</span>
              </div>
              <p className="mt-1.5 font-ui text-[12px] leading-[1.55] text-neutral-600">
                所有回答均严格基于{PROFILE.name}已核实的开源代码与履历事实，点击下方标签可直接提问，或在左侧 PDF 中划词提问。
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-left font-ui text-[12px] leading-[1.4] text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-950"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {activeBranch.messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {msg.selectedSnippet && msg.role === 'user' && (
                  <div className="mb-1 max-w-[88%] truncate rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-ui text-[11px] text-amber-900">
                    引用划词：「{msg.selectedSnippet}」
                  </div>
                )}

                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 font-ui text-[12.5px] leading-[1.6] ${
                    msg.role === 'user'
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  {msg.content ? (
                    renderSimpleMarkdown(msg.content)
                  ) : (
                    <span className="inline-flex items-center gap-1 text-neutral-400">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-400" />
                      正在检索履历细节…
                    </span>
                  )}
                </div>

                {/* Citations & Branch Fork Actions for Assistant messages */}
                {msg.role === 'assistant' && msg.content && !isStreaming && (
                  <div className="mt-1.5 flex max-w-[95%] flex-wrap items-center gap-1.5">
                    {msg.citations?.filter((c): c is CitationRef => Boolean(c)).map((c) => (
                      <button
                        key={c.citeId}
                        type="button"
                        onClick={() => onJumpToCite(c.citeId, c.page)}
                        className="inline-flex items-center gap-1 rounded-md border border-black/[0.08] bg-white px-2 py-0.5 font-ui text-[11px] text-neutral-600 transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-neutral-950"
                      >
                        <FileText className="h-3 w-3 text-amber-600" />
                        <span>{c.label}</span>
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleForkFromMessage(idx)}
                      title="从这条回答分叉出新对话分支"
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-ui text-[11px] text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
                    >
                      <GitBranch className="h-3 w-3" />
                      <span>从此分叉追问</span>
                    </button>
                  </div>
                )}

                {/* Contextual follow-up pills on the latest assistant message */}
                {msg.role === 'assistant' &&
                  idx === activeBranch.messages.length - 1 &&
                  msg.followUps &&
                  msg.followUps.length > 0 &&
                  !isStreaming && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.followUps.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => void sendMessage(f)}
                          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-1 text-left font-ui text-[11.5px] text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-950"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            <div ref={listEndRef} />
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="border-t border-black/[0.06] p-3"
      >
        <div className="flex items-end gap-2 rounded-3xl border border-black/[0.1] bg-white px-3.5 py-2 focus-within:border-neutral-400">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="针对她的履历或架构提问…"
            className="max-h-24 flex-1 resize-none bg-transparent font-ui text-[12.5px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            aria-label="发送问题"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-opacity disabled:opacity-30"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
};
