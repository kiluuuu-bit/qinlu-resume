export interface OutlineItem {
  id: string;
  title: string;
  page: number;
  citeId: string;
}

export interface CitationRef {
  citeId: string;
  label: string;
  page: number;
}

export interface ArchFigure {
  id: string;
  figNumber: number;
  title: string;
  subtitle: string;
  company: string;
  citeId: string;
  summary: string;
  highlights: string[];
  askPrompt: string;
}

const env = import.meta.env;

export const PROFILE = {
  name: (env.VITE_PROFILE_NAME as string | undefined)?.trim() || '候选人',
  monogram: (env.VITE_PROFILE_MONOGRAM as string | undefined)?.trim() || 'CV',
  pdfFilename: (env.VITE_PDF_FILENAME as string | undefined)?.trim() || 'resume.pdf',
  phone: (env.VITE_CONTACT_PHONE as string | undefined)?.trim() || '',
  email: (env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || '',
  githubLabel: (env.VITE_GITHUB_LABEL as string | undefined)?.trim() || '',
  githubUrl: (env.VITE_GITHUB_URL as string | undefined)?.trim() || '',
  education: {
    school: (env.VITE_EDU_SCHOOL as string | undefined)?.trim() || '',
    major: (env.VITE_EDU_MAJOR as string | undefined)?.trim() || '',
    period: (env.VITE_EDU_PERIOD as string | undefined)?.trim() || '',
  },
  summary:
    '10 年前端开发经验，深耕在线协同富文本编辑器（OT → CRDT）、复杂企业级工作空间与 AI 应用交互。先后就职于字节跳动（飞书文档/表格）、Shopee 及新加坡开源 AI 工作空间 AppFlowy，长期负责核心前端研发与架构演进，具备从 0 到 1 架构设计、超大规模性能优化与全链路工程落地能力。',
};

export const SKILL_GROUPS = [
  {
    citeId: 'skills-editor',
    label: '协同编辑器与 CRDT',
    items:
      '深度实践 Slate.js、Yjs（CRDT）、OT-JSON / EasySync 协同算法、Quill Delta、Block 文档模型、选区/光标同步与分布式 Undo/Redo',
  },
  {
    citeId: 'skills-arch',
    label: '前端架构与框架',
    items:
      'TypeScript、React、Vite / Webpack、Redux Toolkit、微前端（Qiankun）、Tailwind CSS、IndexedDB / Dexie 本地存储与虚拟滚动',
  },
  {
    citeId: 'skills-ai',
    label: 'AI 交互与工作空间',
    items:
      'Scoped RAG 上下文检索交互、ReadableStream 流式渲染、选区 Inline AI 写作、多视图数据库（Grid / Board / Calendar / Timeline）',
  },
  {
    citeId: 'skills-perf',
    label: '性能与工程质量',
    items:
      'SSR / SSG、首屏与包体积极致优化、超大规模表格内存与帧率调优、Jest / Playwright 自动化测试、Docker / Nginx 发布体系',
  },
];

export const OUTLINE_ITEMS: OutlineItem[] = [
  { id: 'sec-summary', title: '个人概览与核心技术栈', page: 1, citeId: 'skills-editor' },
  { id: 'sec-appflowy', title: 'AppFlowy · AppFlowy-Web', page: 1, citeId: 'appflowy-editor' },
  { id: 'sec-shopee', title: 'Shopee · 商家服务平台', page: 1, citeId: 'shopee-perf' },
  { id: 'sec-feishu', title: '字节跳动 · 飞书文档与表格', page: 2, citeId: 'feishu-doc' },
  { id: 'sec-early', title: '早期工作经历（2015–2018）', page: 2, citeId: 'early-exp' },
  {
    id: 'sec-edu',
    title: PROFILE.education.school ? `教育经历 · ${PROFILE.education.school}` : '教育经历',
    page: 2,
    citeId: 'edu-hnu',
  },
];

export const ARCH_FIGURES: ArchFigure[] = [
  {
    id: 'fig-appflowy-editor',
    figNumber: 1,
    title: 'AppFlowy-Web 协同编辑器核心架构',
    subtitle: 'Slate.js ↔ 自研 slate-yjs 双向编译器 ↔ Y.Doc / AppFlowy-Collab',
    company: 'AppFlowy (2023–2025)',
    citeId: 'appflowy-editor',
    summary:
      '独立从 0 到 1 搭建开源 Web 端富文本编辑器。通过自研 slate-yjs 适配层精准对齐原生 Rust/Flutter 端的 Y.Doc 模型（blocks Y.Map、children_map、text_map + quill-delta），并构建 29 类 Block 插件管线与双态渲染拆分。',
    highlights: [
      '插件管线：withYjs → withYHistory → withReact → withPlugins（Markdown/Copy/Paste/SimpleTable/Subpages）',
      '变更双向编译：Slate Ops ↔ YEvent，严格执行删先于增、父先于子排序及文档切换选区容错',
      '协同撤销：基于 Y.UndoManager + RelativeRange 实现多人协同下的本地撤销重做与光标还原',
      '双态拆分：CollaborativeEditor（全量协同）vs StaticEditor（公开只读 + readSummary 切片 + lazy Overlay）',
    ],
    askPrompt: '详细拆解一下你在 AppFlowy-Web 里自研 slate-yjs 协同适配层的架构设计，为什么不直接用现成库？',
  },
  {
    id: 'fig-appflowy-ai',
    figNumber: 2,
    title: 'AppFlowy AI Workspace 交互闭环',
    subtitle: 'Scoped RAG 子树过滤 + ReadableStream 流式渲染 + Inline AI 回插',
    company: 'AppFlowy (2023–2025)',
    citeId: 'appflowy-ai',
    summary:
      '主导 Web 端从对话抽屉到文档内联写作的完整 AI 交互体系，解决流式 Markdown 渲染抖动、跨页面上下文精准引用与选区结构化回插问题。',
    highlights: [
      'Scoped RAG：支持按工作空间与文档子树（collectScopedRagIds）精确限定 AI 检索上下文边界',
      '流式解析：基于 ReadableStream 异步迭代器逐块解析结构化 JSON / Markdown 流式输出',
      'Inline AI 写作：编辑器选区浮动工具栏直接唤起 AI 续写、总结、翻译并一键替换为结构化 Block',
      '多场景融合：覆盖 AI Chat 抽屉、AI 会议纪要 Block 与数据库行级 AI 自动摘要/翻译',
    ],
    askPrompt: '你在 AppFlowy-Web 是怎么设计 AI 交互和流式渲染体验的？有哪些前端细节难点？',
  },
  {
    id: 'fig-appflowy-3tier',
    figNumber: 3,
    title: 'AppFlowy-Web 三层解耦与本地优先架构',
    subtitle: '数据获取（REST/GoTrue/WS）→ 数据处理（Yjs/IndexedDB/Dexie）→ 视图渲染',
    company: 'AppFlowy (2023–2025)',
    citeId: 'appflowy-workspace',
    summary:
      '以「低耦合、高内聚」三层架构独立支撑 Web 端从单页分享演进为完整企业级工作空间，同时保证弱网/离线可用性。',
    highlights: [
      'Data Fetching：统一封装 REST API、GoTrue 鉴权与 WebSocket（/ws/v1）实时通道',
      'Data Processing：Yjs CRDT 联合 y-indexeddb 与 Dexie 构建本地持久化与离线 Sync Outbox',
      'Multi-View：支撑 Grid / Kanban Board / Gallery / Calendar / Timeline / Dashboard 等多视图数据库',
      '工程化底座：Vite 6 + TypeScript + Tailwind / Radix / MUI + Jest & Playwright 端到端保障',
    ],
    askPrompt: '在 AppFlowy-Web 中，你是如何规划整套 Web 端三层架构与多视图数据库的？',
  },
  {
    id: 'fig-feishu-sheet',
    figNumber: 4,
    title: '飞书表格（Sheet）超大规模性能攻坚',
    subtitle: '500W 单元格不卡死 · 200W 单元格拖拽 11s→3s · 内存降 30%',
    company: '字节跳动 · 飞书 (2018–2021)',
    citeId: 'feishu-sheet',
    summary:
      '针对百万级单元格电子表格的渲染、拖拽与内存瓶颈进行系统性剖面治理，并参与 Sheet SDK 模块化与新引擎落地。',
    highlights: [
      '拖拽性能：200W 单元格拖拽行列从 11s 降至 3s（-73%）；500W 单元格彻底消除卡死并压至 10s 内',
      '加载链路：优化首屏包体积与关键路径，TTV（Time to Interactive/View）从 2.2s 降至 1.8s',
      '内存治理：输出表格内存分析报告并落地回收优化，整体内存占用降低 30%',
      'SDK 与新引擎：抽象数据层、重构模块数据流，在新引擎下落地图片、Mention 与行高测量计算',
    ],
    askPrompt: '飞书表格里 200W 到 500W 单元格拖拽卡顿和内存降 30% 具体是怎么排查优化的？',
  },
  {
    id: 'fig-feishu-doc',
    figNumber: 5,
    title: '飞书文档（Doc → DocX）架构演进与 SSR',
    subtitle: 'Etherpad → Block 架构 Doc 2.0 · SSR 首屏耗时降 80% · 移动端包体积 -60%',
    company: '字节跳动 · 飞书 (2018–2021)',
    citeId: 'feishu-doc',
    summary:
      '亲历飞书文档从早期 Etherpad 架构向现代 Block 架构（Doc 2.0）的完整跃迁，负责核心数据结构、选区与全链路首屏性能优化。',
    highlights: [
      'Doc 2.0 架构：参与新一代文档数据结构、模块化拆分、Block 模型与复杂选区实现',
      'SSR 接入：主导文档 SSR 方案设计与接入，首屏打开耗时大幅降低 80%',
      '端内轻量化：优化移动端冷启动包体积缩减 60%，解决超大文档编辑与评论滚动掉帧',
      '生态集成：交付 Reminder、文件卡片、翻译、Doc 嵌入 Lark 及 Bitable 多维表格嵌入块',
    ],
    askPrompt: '飞书文档从 Etherpad 升级到 Block 架构 Doc 2.0 经历了什么？这对后来做 AppFlowy 有什么帮助？',
  },
  {
    id: 'fig-shopee-micro',
    figNumber: 6,
    title: 'Shopee 商家平台微前端与白屏治理',
    subtitle: 'Qiankun 页面/弹框双模式隔离 · 白屏耗时降 70% · 多市场开关治理',
    company: 'Shopee (2021–2022)',
    citeId: 'shopee-perf',
    summary:
      '在跨区域电商商家服务平台中解决微前端隔离顽疾、多市场代码侵入与首屏加载瓶颈，并将优化方案工具化赋能多团队。',
    highlights: [
      '首屏优化 -70%：Webpack 分包压缩 + SW 缓存 + SSR/SSG 预加载，封装为通用性能工具推广至兄弟团队',
      'Qiankun 双模式：支撑子应用以「独立页面」或「业务弹框」双模式接入，攻克沙箱隔离不彻底问题',
      '多市场治理：设计组件级开关配置方案，彻底阻断不同国家/区域市场的上下文逻辑侵入',
      '发布平台：提供纵向服务模板，实现灰度下发、版本控制与秒级回滚 + Sentry 监控闭环',
    ],
    askPrompt: '在 Shopee 接入 Qiankun 实现页面+弹框双模式时，遇到了哪些沙箱隔离问题？',
  },
];

export const CITATION_MAP: Record<string, CitationRef> = {
  'skills-editor': { citeId: 'skills-editor', label: '核心技术栈 · 协同编辑器与 CRDT', page: 1 },
  'skills-ai': { citeId: 'skills-ai', label: '核心技术栈 · AI 交互与工作空间', page: 1 },
  'appflowy-editor': { citeId: 'appflowy-editor', label: '第 1 页 · AppFlowy 编辑器架构', page: 1 },
  'appflowy-ai': { citeId: 'appflowy-ai', label: '第 1 页 · AppFlowy AI 交互体系', page: 1 },
  'appflowy-workspace': { citeId: 'appflowy-workspace', label: '第 1 页 · AppFlowy 三层架构与工作空间', page: 1 },
  'shopee-perf': { citeId: 'shopee-perf', label: '第 1 页 · Shopee 首屏优化 -70%', page: 1 },
  'shopee-qiankun': { citeId: 'shopee-qiankun', label: '第 1 页 · Shopee Qiankun 微前端', page: 1 },
  'feishu-doc': { citeId: 'feishu-doc', label: '第 2 页 · 飞书文档 Doc 2.0 & SSR -80%', page: 2 },
  'feishu-sheet': { citeId: 'feishu-sheet', label: '第 2 页 · 飞书表格 500W 单元格优化', page: 2 },
  'early-exp': { citeId: 'early-exp', label: '第 2 页 · 早期工作经历', page: 2 },
  'edu-hnu': { citeId: 'edu-hnu', label: '第 2 页 · 教育经历', page: 2 },
};

export const STARTER_PROMPTS = [
  '她在 AppFlowy-Web 从零设计的编辑器架构有什么亮点？',
  '飞书表格 500W 单元格性能优化是怎么做到的？',
  '对比她在飞书（OT）和 AppFlowy（CRDT）的协同技术栈',
  '她做过哪些 AI 应用前端交互？',
];
