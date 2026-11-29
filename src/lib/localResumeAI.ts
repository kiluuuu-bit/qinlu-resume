import { CITATION_MAP, CitationRef, PROFILE } from '../data/resumeData';

export interface LocalAIResponse {
  answer: string;
  citations: CitationRef[];
  followUps: string[];
}

export function generateLocalResumeAnswer(
  query: string,
  selectedSnippet?: string
): LocalAIResponse {
  const q = `${query} ${selectedSnippet ?? ''}`.toLowerCase();

  if (selectedSnippet && selectedSnippet.trim().length > 0) {
    if (q.includes('slate') || q.includes('yjs') || q.includes('编辑器') || q.includes('block') || q.includes('appflowy')) {
      return {
        answer: `针对你选中的「${selectedSnippet.slice(0, 42)}${selectedSnippet.length > 42 ? '…' : ''}」，这是${PROFILE.name}在 **AppFlowy-Web**（2023.03–2025.11）作为**Web 端负责人**主导的核心代表作：\n\n1. **双向协同内核（自研 \`slate-yjs\`）**：她没有直接套用通用胶水库，而是自研适配层将 Slate 操作（\`insert_text\`、\`set_node\` 等）与 AppFlowy-Collab 原生 Rust/Flutter 端的 \`Y.Doc\` 结构（\`blocks\` Y.Map、\`children_map\`、\`text_map\` + \`quill-delta\`）对齐，并处理删除先于新增、父节点先于子节点排序及切换文档时的选区校验。\n2. **插件与双态性能**：通过 \`withYjs → withYHistory → withReact → withPlugins\` 组合管线支撑 29 类 Block（含单块级 ErrorBoundary 与 Pragmatic DnD 拖拽），同时拆分 \`CollaborativeEditor\` 与 \`StaticEditor\`，兼顾重度协同与公开站点秒开。`,
        citations: [CITATION_MAP['appflowy-editor'], CITATION_MAP['appflowy-workspace']],
        followUps: [
          '为什么在 AppFlowy 用 Yjs 而非 OT？',
          '她还主导了哪些 AppFlowy AI 交互？',
          '这和她在飞书 Doc 2.0 的经验有什么传承？',
        ],
      };
    }
  }

  if (q.includes('对比') || q.includes('差异') || q.includes('区别') || q.includes('传承') || q.includes('ot')) {
    return {
      answer: `把${PROFILE.name}在**飞书文档（2018–2021）**与 **AppFlowy-Web（2023–2025）** 的架构放在一起看，正好是一条从「中心化协同」到「去中心化 Local-First」的演进对比：\n\n1. **协同算法内核（OT → CRDT）**：\n   - **飞书文档**：早期基于 Etherpad，后期升级到 Block 化 **Doc 2.0（DocX）**，底层依赖中心化服务端定序的 **OT-JSON / EasySync** 协同模型；\n   - **AppFlowy-Web**：采用去中心化 **CRDT（Yjs）**，自研 \`slate-yjs\` 双向编译层将 Slate Ops 映射到 \`Y.Doc\`（\`blocks\` Y.Map + \`children_map\` + \`text_map\` + \`quill-delta\`），支持离线编辑与无冲突合并。\n2. **数据流与端侧定位（云端 SSR → Local-First）**：\n   - **飞书文档**：重度优化云端 SSR 首屏（-80%）与移动端包体积（-60%）；\n   - **AppFlowy-Web**：以「数据获取 → Yjs + \`y-indexeddb\` + Dexie 本地持久化 → 视图渲染」三层架构实现本地优先，并原生对齐 Rust/Flutter 桌面端同步协议。\n3. **业务边界延伸**：飞书时期主攻超大文档渲染与多维表格嵌入；AppFlowy 时期则进一步把编辑器和 **Scoped RAG / 流式 Inline AI / 多视图数据库** 融合成完整 AI Workspace。`,
      citations: [
        CITATION_MAP['feishu-doc'],
        CITATION_MAP['appflowy-editor'],
        CITATION_MAP['appflowy-workspace'],
      ],
      followUps: [
        '她的 3 层前端解耦架构是怎么设计的？',
        '她在 AppFlowy 做过哪些 AI 交互功能？',
        '飞书表格 500W 单元格性能优化是怎么做到的？',
      ],
    };
  }

  if (q.includes('三层') || q.includes('数据库') || q.includes('indexeddb') || q.includes('dexie')) {
    return {
      answer: `在 **AppFlowy-Web** 中，${PROFILE.name}采用了高内聚、低耦合的**三层前端架构**来支撑多视图工作空间与离线能力：\n\n• **1. Data Fetching 层**：统一收敛 REST API、GoTrue 鉴权与 WebSocket（\`/ws/v1\`）实时通道，隔离网络协议变更。\n• **2. Data Processing 层**：以 **Yjs CRDT** 为核心状态源，结合 \`y-indexeddb\` 与 **Dexie** 实现本地离线持久化与 Sync Outbox 弱网队列，并通过 Redux Toolkit / RxJS 协调视图状态。\n• **3. Data Rendering 层**：基于 React 18 + Tailwind + Radix / MUI 渲染 **Grid / Board / Gallery / Calendar / Timeline / Dashboard** 等多视图数据库（配合 \`@tanstack/react-virtual\` 虚拟滚动）与 **Publish 公开站点**。`,
      citations: [CITATION_MAP['appflowy-workspace'], CITATION_MAP['appflowy-editor']],
      followUps: [
        '她在 AppFlowy-Web 从零设计的编辑器架构有什么亮点？',
        '她在 AppFlowy 做过哪些 AI 交互功能？',
        '对比她在飞书文档和 AppFlowy 的架构差异',
      ],
    };
  }

  if (q.includes('ai') || q.includes('rag') || q.includes('chat') || q.includes('流式') || q.includes('模型')) {
    return {
      answer: `${PROFILE.name}的 AI 前端工程实践主要落地在 **AppFlowy-Web**（2023–2025）中，覆盖对话式与文档内联两条主线：\n\n• **Scoped RAG 上下文检索交互**：在 AI Chat 抽屉中支持按当前工作空间与文档子树（\`collectScopedRagIds\`）精准圈定参考上下文，避免无关页面污染回答。\n• **流式渲染与异步解析**：基于原生 \`ReadableStream\` 实现流式 JSON / Markdown 实时解析与增量渲染，保证长回复与代码/公式块的平滑输出。\n• **选区 Inline AI 写作**：在编辑器选区浮窗中集成 \`AIAssistant\`，支持划词续写、总结、翻译，并可直接将 AI 生成结果结构化回插为编辑器 Block；此外还落地了 AI 会议纪要 Block 与数据库行级 AI 总结/翻译交互。`,
      citations: [CITATION_MAP['appflowy-ai'], CITATION_MAP['skills-ai']],
      followUps: [
        '她负责的编辑器架构具体是怎样的？',
        '除了 AI 之外，AppFlowy-Web 还有哪些复杂模块？',
        '她的工程化与测试体系如何？',
      ],
    };
  }

  if (
    q.includes('appflowy') ||
    q.includes('slate') ||
    q.includes('yjs') ||
    q.includes('crdt') ||
    q.includes('编辑器') ||
    q.includes('editor')
  ) {
    return {
      answer: `在 **AppFlowy**（2023.03–2025.11），${PROFILE.name}作为 **Web 端负责人**，从 0 到 1 搭建并维护了开源仓库 \`AppFlowy-IO/AppFlowy-Web\`，最核心的成果正是**富文本编辑器架构设计**：\n\n• **自研 \`slate-yjs\` 双向协同适配层**：对齐原生 Rust/Flutter 端 \`Y.Doc\`（\`blocks\` Y.Map + \`children_map\` + \`text_map\` + \`quill-delta\`），实现 Slate Ops 与 YEvent 的双向编译、批量刷新及删先于增/父先于子变更排序，解决跨端协同和页面切换选区校验容错；基于 \`Y.UndoManager\` 与 \`RelativeRange\` 实现多人协同下可靠的本地 Undo/Redo。\n• **29 类 Block 插件管线**：以 \`withYjs → withYHistory → withReact → withPlugins\` 串联 Markdown、表格、子页面等插件，覆盖代码块、KaTeX、Mermaid、嵌入式数据库、AI 会议块等 29 种 Block，每个 Block 独立包裹 \`ErrorBoundary\` 并集成 Pragmatic DnD 拖拽与远端 Awareness 光标。\n• **双态渲染拆分**：区分重度协同的 \`CollaborativeEditor\` 与只读公开分享的 \`StaticEditor\`（配合 \`readSummary\` 摘要切片与懒加载 Overlay），兼顾编辑流畅度与首屏加载速度。`,
      citations: [CITATION_MAP['appflowy-editor'], CITATION_MAP['skills-editor']],
      followUps: [
        '她在 AppFlowy 做过哪些 AI 交互功能？',
        '对比她在飞书文档和 AppFlowy 的架构差异',
        '她的 3 层前端解耦架构是怎么设计的？',
      ],
    };
  }

  if (q.includes('表格') || q.includes('sheet') || q.includes('500') || q.includes('200') || q.includes('内存') || q.includes('飞书') || q.includes('字节')) {
    return {
      answer: `在字节跳动（2018.04–2021.05）**飞书文档与表格（Lark Docs & Sheets）**团队期间，${PROFILE.name}同时覆盖了架构演进与超大规模性能攻坚：\n\n• **飞书表格（Sheet）超大规模性能**：\n  - 攻克超大表格行列拖拽瓶颈：**200W 单元格拖拽耗时从 11s 优化至 3s（-73%），500W 单元格彻底消除卡死并压缩至 10s 内**；\n  - 优化首屏包体积与加载链路，**TTV 从 2.2s 降至 1.8s**；\n  - 完成表格内存剖析治理，输出分析报告并实现**内存占用降低 30%**；参与 Sheet SDK 模块划分与数据层抽象。\n• **飞书文档（Doc → Doc 2.0）**：\n  - 参与在线文档从 Etherpad 升级到基于 Block 的 **Doc 2.0（DocX）** 架构设计（数据结构、模块化、选区）；\n  - 主导文档 SSR 方案设计与接入，**首屏打开耗时降低 80%**，**移动端冷启动包体积缩减 60%**。`,
      citations: [CITATION_MAP['feishu-sheet'], CITATION_MAP['feishu-doc']],
      followUps: [
        '飞书这段经历对她后来在 AppFlowy 有什么帮助？',
        '她在 Shopee 的性能优化成果有哪些？',
        '总结她 10 年里最亮眼的量化数据',
      ],
    };
  }

  if (q.includes('shopee') || q.includes('虾皮') || q.includes('qiankun') || q.includes('微前端') || q.includes('白屏')) {
    return {
      answer: `在 **Shopee（深圳虾皮 · Merchant Service，2021.06–2022.11）** 期间，${PROFILE.name}除了承担团队项目管理与方案评审外，重点攻克了三项企业级前端基建难题：\n\n• **首屏性能体系化优化**：通过 Webpack 分包压缩、Service Worker 缓存及 SSR/SSG 模板预加载，**将白屏时间降低 70%**，并将整套策略封装成通用性能工具提供给其他团队复用。\n• **Qiankun 微前端深度改造**：结合商家平台业务场景，创新提供「独立页面 + 业务弹框」双接入模式，并解决了 Qiankun 底层沙箱隔离不彻底引起的多个线上冲突。\n• **多市场隔离与发布基建**：将多市场（区域）能力封装为开关驱动的组件配置体系，阻断跨市场上下文侵入；优化发布平台实现纵向服务灰度下发与及时回滚。`,
      citations: [CITATION_MAP['shopee-perf'], CITATION_MAP['shopee-qiankun']],
      followUps: [
        '她后来为什么加入 AppFlowy 主导 Web 端从 0 到 1？',
        '她在 AppFlowy 的三层架构是怎么设计的？',
        '看看她和团队协作与测试质量相关的经验',
      ],
    };
  }

  if (q.includes('总结') || q.includes('亮点') || q.includes('优势')) {
    return {
      answer: `${PROFILE.name}的核心竞争力可以概括为一条稀缺的进化主线：**「超大规模协同产品性能调优（飞书）→ 企业级微前端与基建（Shopee）→ 独立 0→1 开源 AI 工作空间（AppFlowy）」**。\n\n1. **极少见的双协同范式实战**：早期在飞书文档接触 OT-JSON / EasySync 体系并参与 Block 化 Doc 2.0；随后在 AppFlowy-Web 完整落地基于 **Slate + Yjs（CRDT）** 的跨端协同架构，懂两代协同底层。\n2. **真刀真枪的量化战绩**：文档 SSR 首屏 **-80%**、移动端冷启动包体积 **-60%**、500W 单元格拖拽消除卡死压至 **10s 内**、200W 单元格 **11s→3s**、表格内存 **-30%**、Shopee 白屏 **-70%**。\n3. **全链路独立 Owner 能力**：在 AppFlowy 独立扛起编辑器、3 层解耦架构、多视图数据库及 AI Workspace 全套交互并开源交付。`,
      citations: [
        CITATION_MAP['appflowy-editor'],
        CITATION_MAP['feishu-sheet'],
        CITATION_MAP['shopee-perf'],
      ],
      followUps: [
        '深挖 AppFlowy-Web 编辑器的 slate-yjs 设计',
        '了解她在 AppFlowy 做的 AI 交互细节',
        '她的教育背景和联系方式是什么？',
      ],
    };
  }

  return {
    answer: `${PROFILE.name}拥有 **10 年前端开发经验**，最近一段经历（2023.03–2025.11）是在新加坡开源 AI 协同工作空间 **AppFlowy** 担任**资深前端工程师（Web 端负责人）**，从零创建并维护开源仓库 \`AppFlowy-IO/AppFlowy-Web\`。\n\n你可以点击左侧简历任意段落、切换顶部 **Index** 查看 6 张架构图，或直接向我提问她的：\n• **AppFlowy 编辑器架构**（Slate + Yjs 双向同步、29 类 Block 插件体系）\n• **AI Workspace 交互**（Scoped RAG、流式渲染、Inline AI 写作）\n• **飞书文档/表格性能**（SSR -80%、500W 单元格优化、内存 -30%）\n• **Shopee 微前端与工程化**（Qiankun 双模式、白屏 -70%）`,
    citations: [
      CITATION_MAP['appflowy-editor'],
      CITATION_MAP['appflowy-ai'],
      CITATION_MAP['feishu-doc'],
    ],
    followUps: [
      '她在 AppFlowy-Web 从零设计的编辑器架构有什么亮点？',
      '飞书表格 500W 单元格性能优化是怎么做到的？',
      '她做过哪些 AI 应用前端交互？',
    ],
  };
}
