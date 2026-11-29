import React from 'react';

interface ArchDiagramProps {
  figureId: string;
}

export const ArchDiagram: React.FC<ArchDiagramProps> = ({ figureId }) => {
  switch (figureId) {
    case 'fig-appflowy-editor':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="AppFlowy-Web 编辑器架构图">
          <rect width="640" height="360" fill="#f5f4f0" />
          {/* Header badge */}
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            AppFlowy-IO/AppFlowy-Web · src/components/editor &amp; src/application/slate-yjs
          </text>

          {/* Left: Slate Pipeline */}
          <rect x="24" y="54" width="184" height="196" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="36" y="78" fill="#171717" fontSize="12" fontWeight="600">
            Slate.js 渲染与插件链
          </text>
          {[
            { name: 'withYjs', desc: '批量/选区容错' },
            { name: 'withYHistory', desc: 'RelativeRange' },
            { name: 'withReact', desc: 'DOM 节点补丁' },
            { name: 'withPlugins', desc: 'MD / DnD / 表格' },
          ].map((item, i) => (
            <g key={item.name} transform={`translate(36, ${92 + i * 37})`}>
              <rect width="160" height="29" rx="6" fill="#f5f5f4" stroke="#e5e5e5" />
              <text x="8" y="18.5" fill="#171717" fontSize="10" fontFamily="monospace" fontWeight="600">
                {item.name}
              </text>
              <text x="152" y="18.5" textAnchor="end" fill="#737373" fontSize="9.5">
                {item.desc}
              </text>
            </g>
          ))}

          {/* Middle: Custom slate-yjs compiler */}
          <rect x="228" y="54" width="184" height="196" rx="10" fill="#171717" />
          <text x="242" y="78" fill="#ffffff" fontSize="12" fontWeight="600">
            自研 slate-yjs 双向桥
          </text>
          <text x="242" y="100" fill="#a3a3a3" fontSize="9.5" fontFamily="monospace">
            applyToYjs (Slate → Yjs)
          </text>
          <rect x="242" y="112" width="156" height="46" rx="6" fill="#262626" />
          <text x="250" y="131" fill="#fbbf24" fontSize="10" fontFamily="monospace">
            translateYEvents
          </text>
          <text x="250" y="147" fill="#d4d4d4" fontSize="9.5">
            删先于增 · 父先于子排序
          </text>
          <rect x="242" y="168" width="156" height="66" rx="6" fill="#262626" />
          <text x="250" y="187" fill="#34d399" fontSize="10" fontFamily="monospace">
            29 类 Block 组件体系
          </text>
          <text x="250" y="205" fill="#d4d4d4" fontSize="9.5">
            单块 ErrorBoundary 隔离
          </text>
          <text x="250" y="221" fill="#d4d4d4" fontSize="9.5">
            Awareness 远端多人光标
          </text>

          {/* Right: Y.Doc Schema */}
          <rect x="432" y="54" width="184" height="196" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="444" y="78" fill="#171717" fontSize="12" fontWeight="600">
            AppFlowy-Collab Y.Doc
          </text>
          {[
            { k: 'blocks (Y.Map)', d: '节点类型与属性' },
            { k: 'children_map', d: '嵌套树结构映射' },
            { k: 'text_map (Y.Text)', d: 'quill-delta 富文本' },
            { k: 'Rust / Flutter 同步', d: '跨端 CRDT 协议对齐' },
          ].map((item, i) => (
            <g key={item.k} transform={`translate(444, ${92 + i * 37})`}>
              <rect width="160" height="29" rx="6" fill="#fafaf9" stroke="#e5e5e5" />
              <text x="8" y="13" fill="#171717" fontSize="9.5" fontFamily="monospace" fontWeight="600">
                {item.k}
              </text>
              <text x="8" y="24" fill="#737373" fontSize="9">
                {item.d}
              </text>
            </g>
          ))}

          {/* Arrows */}
          <path d="M 208 152 L 228 152" stroke="#525252" strokeWidth="1.8" />
          <path d="M 412 152 L 432 152" stroke="#525252" strokeWidth="1.8" />

          {/* Bottom Split: Collaborative vs Static */}
          <rect x="28" y="272" width="284" height="62" rx="8" fill="#ffffff" stroke="#d4d4d4" />
          <text x="42" y="295" fill="#171717" fontSize="11.5" fontWeight="600">
            CollaborativeEditor（全量协同编辑）
          </text>
          <text x="42" y="316" fill="#525252" fontSize="10.5">
            Y.UndoManager · 实时光标 · 评论锚点重扫
          </text>

          <rect x="328" y="272" width="284" height="62" rx="8" fill="#ffffff" stroke="#d4d4d4" />
          <text x="342" y="295" fill="#171717" fontSize="11.5" fontWeight="600">
            StaticEditor（公开分享极速渲染）
          </text>
          <text x="342" y="316" fill="#525252" fontSize="10.5">
            剥离 Yjs 依赖 · readSummary 切片 · lazy Overlay
          </text>
        </svg>
      );

    case 'fig-appflowy-ai':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="AppFlowy AI Workspace 交互闭环">
          <rect width="640" height="360" fill="#f5f4f0" />
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            AI Workspace · Scoped RAG + ReadableStream + Inline AI Writer
          </text>

          {/* 3 Stages */}
          <rect x="28" y="64" width="176" height="230" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="44" y="90" fill="#171717" fontSize="12.5" fontWeight="600">
            1. Scoped RAG 圈选
          </text>
          <rect x="44" y="106" width="144" height="44" rx="6" fill="#fef3c7" stroke="#f59e0b" />
          <text x="52" y="125" fill="#92400e" fontSize="10.5" fontFamily="monospace">
            collectScopedRagIds
          </text>
          <text x="52" y="141" fill="#78350f" fontSize="9.5">
            工作空间 / 子树精准过滤
          </text>
          <rect x="44" y="164" width="144" height="50" rx="6" fill="#f5f5f4" />
          <text x="52" y="185" fill="#171717" fontSize="10.5" fontWeight="600">
            @ 引用上下文页面
          </text>
          <text x="52" y="202" fill="#525252" fontSize="9.5">
            避免无关文档噪声干扰
          </text>
          <rect x="44" y="226" width="144" height="50" rx="6" fill="#f5f5f4" />
          <text x="52" y="247" fill="#171717" fontSize="10.5" fontWeight="600">
            编辑器选区浮窗
          </text>
          <text x="52" y="264" fill="#525252" fontSize="9.5">
            AIAssistant 划词即呼出
          </text>

          <rect x="232" y="64" width="176" height="230" rx="10" fill="#171717" />
          <text x="248" y="90" fill="#ffffff" fontSize="12.5" fontWeight="600">
            2. 流式异步引擎
          </text>
          <rect x="248" y="110" width="144" height="54" rx="6" fill="#262626" />
          <text x="256" y="130" fill="#34d399" fontSize="10.5" fontFamily="monospace">
            ReadableStream
          </text>
          <text x="256" y="148" fill="#d4d4d4" fontSize="9.5">
            AsyncIterator 增量解析
          </text>
          <rect x="248" y="176" width="144" height="54" rx="6" fill="#262626" />
          <text x="256" y="196" fill="#fbbf24" fontSize="10.5" fontFamily="monospace">
            stream-json-parser
          </text>
          <text x="256" y="214" fill="#d4d4d4" fontSize="9.5">
            Markdown / 代码防抖渲染
          </text>
          <text x="248" y="264" fill="#a3a3a3" fontSize="10">
            支持多模型与本地 Ollama
          </text>

          <rect x="436" y="64" width="176" height="230" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="452" y="90" fill="#171717" fontSize="12.5" fontWeight="600">
            3. 结构化回插闭环
          </text>
          {[
            { t: 'Inline 续写 / 改写', s: '直接转为 Slate Block 插入' },
            { t: 'AI Chat 抽屉', s: '保留引用溯源与多轮历史' },
            { t: 'Database 行级 AI', s: '自动摘要与多语言翻译' },
            { t: 'AI 会议纪要块', s: '专用 ai-meeting Block' },
          ].map((item, i) => (
            <g key={item.t} transform={`translate(452, ${108 + i * 44})`}>
              <rect width="144" height="36" rx="6" fill="#f5f5f4" />
              <text x="8" y="16" fill="#171717" fontSize="10.5" fontWeight="600">
                {item.t}
              </text>
              <text x="8" y="30" fill="#525252" fontSize="9.5">
                {item.s}
              </text>
            </g>
          ))}

          <line x1="204" y1="178" x2="232" y2="178" stroke="#525252" strokeWidth="1.8" />
          <line x1="408" y1="178" x2="436" y2="178" stroke="#525252" strokeWidth="1.8" />
        </svg>
      );

    case 'fig-appflowy-3tier':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="AppFlowy-Web 三层架构与本地优先">
          <rect width="640" height="360" fill="#f5f4f0" />
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            Three-Tier Decoupled Architecture · Local-First Sync &amp; Multi-View DB
          </text>

          {/* 3 Horizontal Layers */}
          <rect x="36" y="56" width="568" height="82" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="54" y="80" fill="#171717" fontSize="12.5" fontWeight="700">
            Layer 3 · Data Rendering（React 18 + Tailwind + Radix / MUI）
          </text>
          <text x="54" y="102" fill="#525252" fontSize="10.5">
            富文本编辑器 · 多视图数据库（Grid / Board / Calendar / Timeline）· Publish 站点
          </text>
          <text x="54" y="122" fill="#737373" fontSize="10" fontFamily="monospace">
            @tanstack/react-virtual 虚拟滚动 · Pragmatic DnD · Vite 6 构建
          </text>

          <rect x="36" y="154" width="568" height="82" rx="10" fill="#171717" />
          <text x="54" y="178" fill="#ffffff" fontSize="12.5" fontWeight="700">
            Layer 2 · Data Processing（Yjs CRDT + Redux Toolkit + RxJS）
          </text>
          <text x="54" y="200" fill="#d4d4d4" fontSize="10.5">
            y-indexeddb + Dexie 本地离线持久化 · Sync Outbox 弱网队列 · Awareness 协作状态
          </text>
          <text x="54" y="220" fill="#34d399" fontSize="10" fontFamily="monospace">
            无冲突合并（CRDT）· 本地秒开 · 多端状态一致
          </text>

          <rect x="36" y="252" width="568" height="76" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="54" y="276" fill="#171717" fontSize="12.5" fontWeight="700">
            Layer 1 · Data Fetching（REST / GoTrue Auth / WebSocket /ws/v1）
          </text>
          <text x="54" y="298" fill="#525252" fontSize="10.5">
            对接 AppFlowy Cloud（Rust + PG + Redis）· Protobuf 同步协议 · Jest &amp; Playwright
          </text>
        </svg>
      );

    case 'fig-feishu-sheet':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="飞书表格 500W 单元格性能数据面板">
          <rect width="640" height="360" fill="#f5f4f0" />
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            字节跳动 · 飞书表格（Sheet）超大规模性能攻坚与 SDK
          </text>

          {/* 4 Metric Cards */}
          {[
            { x: 28, y: 56, metric: '11s → 3s', label: '200W 单元格拖拽行列', badge: '-73% 耗时' },
            { x: 328, y: 56, metric: '< 10s', label: '500W 单元格彻底消除卡死', badge: '突破极限' },
            { x: 28, y: 174, metric: '-30%', label: '超大规模表格内存治理', badge: '剖析报告落地' },
            { x: 328, y: 174, metric: '2.2s → 1.8s', label: '首屏 TTV 与包体积监控', badge: '持续防劣化' },
          ].map((c) => (
            <g key={c.label} transform={`translate(${c.x}, ${c.y})`}>
              <rect width="284" height="102" rx="10" fill="#ffffff" stroke="#d4d4d4" />
              <text x="18" y="42" fill="#171717" fontSize="26" fontWeight="700" fontFamily="monospace">
                {c.metric}
              </text>
              <rect x="200" y="20" width="70" height="22" rx="11" fill="#ecfdf5" />
              <text x="235" y="35" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="600">
                {c.badge}
              </text>
              <text x="18" y="74" fill="#404040" fontSize="12" fontWeight="600">
                {c.label}
              </text>
            </g>
          ))}

          {/* Bottom Bar */}
          <rect x="28" y="292" width="584" height="44" rx="8" fill="#171717" />
          <text x="46" y="318" fill="#ffffff" fontSize="11.5">
            Sheet SDK 模块划分与数据层抽象 · 新引擎落地：图片 / Mention / 行高测量计算
          </text>
        </svg>
      );

    case 'fig-feishu-doc':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="飞书文档 Doc 2.0 与 SSR 优化">
          <rect width="640" height="360" fill="#f5f4f0" />
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            字节跳动 · 飞书文档（Doc → DocX 2.0）架构跃迁
          </text>

          <rect x="28" y="64" width="248" height="140" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="46" y="92" fill="#737373" fontSize="11" fontFamily="monospace">
            Doc 1.0 (Etherpad 演进)
          </text>
          <text x="46" y="120" fill="#171717" fontSize="13" fontWeight="600">
            Reminder / 文件卡片 / 翻译
          </text>
          <text x="46" y="142" fill="#525252" fontSize="11">
            Doc 嵌入 Lark · 插入 Bitable Block
          </text>
          <text x="46" y="176" fill="#047857" fontSize="12" fontWeight="700">
            移动端冷启动包体积 -60%
          </text>

          <path d="M 284 134 L 336 134" stroke="#171717" strokeWidth="2.5" />
          <polygon points="336,128 348,134 336,140" fill="#171717" />

          <rect x="356" y="64" width="256" height="140" rx="10" fill="#171717" />
          <text x="374" y="92" fill="#fbbf24" fontSize="11" fontFamily="monospace">
            Doc 2.0 (Block 架构 · DocX)
          </text>
          <text x="374" y="120" fill="#ffffff" fontSize="13" fontWeight="600">
            数据结构 · 模块化 · Block · 选区
          </text>
          <text x="374" y="142" fill="#d4d4d4" fontSize="11">
            解决超大文档编辑与滚动评论卡顿
          </text>
          <text x="374" y="176" fill="#34d399" fontSize="12" fontWeight="700">
            SSR 首屏打开耗时 -80%
          </text>

          <rect x="28" y="232" width="584" height="96" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="46" y="262" fill="#171717" fontSize="12.5" fontWeight="700">
            技术遗产与能力复用（飞书 → AppFlowy）
          </text>
          <text x="46" y="286" fill="#525252" fontSize="11">
            从 OT-JSON / EasySync 到 CRDT（Yjs），跨越两代协同文档内核；对 Block 树、选区模型与
          </text>
          <text x="46" y="306" fill="#525252" fontSize="11">
            超长列表/评论性能卡顿的实战积累，直接支撑后续独立从 0 到 1 打造 AppFlowy-Web 编辑器。
          </text>
        </svg>
      );

    case 'fig-shopee-micro':
    default:
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Shopee 微前端与首屏性能优化">
          <rect width="640" height="360" fill="#f5f4f0" />
          <text x="28" y="34" fill="#737373" fontSize="11" fontFamily="monospace">
            Shopee Merchant Service · Qiankun 双模式 &amp; 首屏工具化
          </text>

          <rect x="28" y="60" width="284" height="252" rx="10" fill="#ffffff" stroke="#d4d4d4" />
          <text x="46" y="88" fill="#171717" fontSize="13" fontWeight="700">
            Qiankun 微前端双模式隔离
          </text>
          <rect x="46" y="106" width="248" height="58" rx="8" fill="#fafaf9" stroke="#e5e5e5" />
          <text x="58" y="128" fill="#171717" fontSize="11.5" fontWeight="600">
            独立页面模式 + 业务弹框模式
          </text>
          <text x="58" y="148" fill="#525252" fontSize="10.5">
            攻克底层 JS/CSS 沙箱隔离不彻底顽疾
          </text>
          <rect x="46" y="178" width="248" height="58" rx="8" fill="#fafaf9" stroke="#e5e5e5" />
          <text x="58" y="200" fill="#171717" fontSize="11.5" fontWeight="600">
            开关驱动多市场（区域）组件隔离
          </text>
          <text x="58" y="220" fill="#525252" fontSize="10.5">
            阻断跨国家/区域逻辑上下文侵入
          </text>
          <text x="46" y="274" fill="#525252" fontSize="10.5">
            纵向服务下发模板 · 灰度发布 · 秒级回滚
          </text>

          <rect x="328" y="60" width="284" height="252" rx="10" fill="#171717" />
          <text x="346" y="88" fill="#ffffff" fontSize="13" fontWeight="700">
            首屏优化工具化（白屏 -70%）
          </text>
          <text x="346" y="138" fill="#34d399" fontSize="34" fontWeight="700" fontFamily="monospace">
            -70%
          </text>
          <text x="346" y="162" fill="#d4d4d4" fontSize="11">
            白屏等待时间大幅压缩
          </text>
          <rect x="346" y="182" width="248" height="106" rx="8" fill="#262626" />
          <text x="358" y="206" fill="#fbbf24" fontSize="10.5" fontFamily="monospace">
            Webpack 分包 + SW 缓存 + SSR/SSG
          </text>
          <text x="358" y="228" fill="#d4d4d4" fontSize="10.5">
            • 模板数据预加载链路
          </text>
          <text x="358" y="248" fill="#d4d4d4" fontSize="10.5">
            • 封装为通用性能工具赋能兄弟团队
          </text>
          <text x="358" y="268" fill="#d4d4d4" fontSize="10.5">
            • 兼容 Sentry 与自研性能监控告警
          </text>
        </svg>
      );
  }
};
