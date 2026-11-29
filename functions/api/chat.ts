interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  PROFILE_NAME?: string;
  CONTACT_EMAIL?: string;
  EDU_SCHOOL?: string;
  EDU_MAJOR?: string;
  EDU_PERIOD?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatReqBody {
  messages?: ChatMessage[];
  selectedSnippet?: string;
}

function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowed =
    origin !== null &&
    (origin === 'https://kiluuuu-bit.github.io' ||
      origin === 'http://127.0.0.1:5173' ||
      origin === 'http://localhost:5173' ||
      /^https:\/\/[a-z0-9-]+\.pages\.dev$/i.test(origin));

  return {
    'Access-Control-Allow-Origin': allowed && origin ? origin : 'https://kiluuuu-bit.github.io',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function buildSystemPrompt(env: Env): string {
  const profileName = env.PROFILE_NAME?.trim() || '候选人';
  const contactEmail = env.CONTACT_EMAIL?.trim() || '';
  const eduInfo = [env.EDU_SCHOOL, env.EDU_MAJOR, env.EDU_PERIOD]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(' · ');

  return `你是「${profileName}个人交互式简历」的 AI 助手。请严格、诚实地基于以下已核实的简历事实回答面试官或访客的问题，严禁编造任何未提及的数字、项目或头衔。回答请使用简洁、专业、有条理的中文（可用 Markdown 加粗与分点）。

【核心履历事实】
- 姓名：${profileName}（10 年前端开发经验）
- 联系方式：${contactEmail ? `${contactEmail} | ` : ''}GitHub: AppFlowy-IO/AppFlowy-Web
${eduInfo ? `- 教育经历：${eduInfo}` : ''}

1. AppFlowy Pte. Ltd.（新加坡 · 开源 AI 协同工作空间）| 资深前端工程师（Web 端负责人）| 2023.03 – 2025.11
- 公司背景：全球头部开源 Notion 替代方案（GitHub 主仓库 75k+ Stars）。${profileName}独立负责开源仓库 AppFlowy-IO/AppFlowy-Web 从 0 到 1 架构设计、研发与维护。
- 富文本编辑器架构（核心代表作）：基于 Slate.js + Yjs 自研 slate-yjs 双向协同适配层，对齐 AppFlowy-Collab 原生 Rust/Flutter 端 Y.Doc 模型（blocks Y.Map、children_map、text_map + quill-delta），实现 Slate Ops 与 YEvent 双向编译、批量刷新、删先于增/父先于子排序及切换文档选区容错；基于 Y.UndoManager 与 RelativeRange 实现协同撤销重做。设计 withYjs -> withYHistory -> withReact -> withPlugins 插件管线与 29 类 Block 组件（含单块级 ErrorBoundary 与 Pragmatic DnD 拖拽、Awareness 远端光标），拆分 CollaborativeEditor 与 StaticEditor（readSummary 切片）。
- AI Workspace 交互：AI Chat 抽屉、按工作空间与文档子树过滤的 Scoped RAG 上下文引用、ReadableStream 流式 JSON 渲染、编辑器选区浮窗 Inline AI 写作助手、AI 会议纪要与数据库行级 AI 总结/翻译。
- 三层架构与工作空间：Data Fetching (REST/GoTrue/WS) -> Data Processing (Yjs + y-indexeddb + Dexie) -> Data Rendering (React + Tailwind/Radix/MUI)，支撑多视图数据库（Grid/Board/Gallery/Calendar/Timeline/Dashboard）、Publish 公开发布及 Jest/Playwright 测试体系。

2. 深圳虾皮信息科技有限公司（Shopee）· Merchant Service | 前端工程师 | 2021.06 – 2022.11
- 负责商家服务平台架构、项目管理、技术方案评审与单测/端测建设。
- Webpack 分包压缩 + SW 缓存 + SSR/SSG 预加载，白屏时间降低 70%，封装为通用性能工具赋能兄弟团队。
- 接入 Qiankun 微前端，支持「页面 + 弹框」双模式并解决底层隔离不彻底问题；设计开关驱动的多市场组件配置隔离方案；优化发布平台支持灰度与秒级回滚。

3. 字节跳动 · 飞书（Lark）文档 & 表格 | 前端工程师 | 2018.04 – 2021.05
- 飞书文档：参与 Etherpad 升级至 Block 架构 Doc 2.0（DocX）设计；主导 SSR 方案接入优化 80% 首屏打开时间；移动端冷启动包体积缩减 60%；解决超大文档编辑与滚动评论卡顿。
- 飞书表格（Sheet）：优化 TTV 从 2.2s 降至 1.8s；200W 单元格拖拽行列从 11s 优化至 3s（-73%），500W 单元格消除卡死并压缩至 10s 内；内存剖析治理降低内存 30%；参与 Sheet SDK 模块与数据层抽象。

4. 早期经历（2015.07 – 2018.03）：任子行（百度地图 API & D3 可视化）、车当（车辆 H5/PC）、萌萌学车（Ruby on Rails）。`;
}

export async function onRequestOptions(context: { request: Request }): Promise<Response> {
  const origin = context.request.headers.get('Origin');
  return new Response(null, { status: 204, headers: getCorsHeaders(origin) });
}

export async function onRequestPost(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;
  const corsHeaders = getCorsHeaders(request.headers.get('Origin'));

  let body: ChatReqBody;
  try {
    body = (await request.json()) as ChatReqBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const geminiKey = env.GEMINI_API_KEY?.trim();
  if (!geminiKey) {
    return new Response(JSON.stringify({ fallback: true, mode: 'local' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .slice(-8)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      content: String(m.content || '').slice(0, 600),
    }))
    .filter((m) => m.content.trim().length > 0);

  if (messages.length === 0) {
    return new Response(JSON.stringify({ fallback: true, mode: 'local' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const snippet = body.selectedSnippet?.trim().slice(0, 200);
  const snippetNote = snippet
    ? `\n\n[用户当前在简历中划词选中了以下片段，请优先围绕该片段解答]：\n"${snippet}"`
    : '';

  const contents = messages.map((m, idx) => ({
    role: m.role,
    parts: [
      {
        text:
          idx === messages.length - 1 && m.role === 'user'
            ? `${m.content}${snippetNote}`
            : m.content,
      },
    ],
  }));

  try {
    const preferred = env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
    const candidates = Array.from(
      new Set([
        preferred,
        'gemini-3.7-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-flash-lite-latest',
      ])
    );

    let lastStatus = 0;
    for (const geminiModel of candidates) {
      try {
        const upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': geminiKey,
            },
            signal: AbortSignal.timeout(10000),
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: buildSystemPrompt(env) }] },
              contents,
              generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
            }),
          }
        );

        lastStatus = upstream.status;
        if (!upstream.ok) {
          continue;
        }

        const data = (await upstream.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text =
          data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';

        if (text.trim()) {
          return new Response(
            JSON.stringify({
              fallback: false,
              mode: 'gemini',
              model: geminiModel,
              answer: text,
            }),
            {
              status: 200,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      } catch {
        continue;
      }
    }

    return new Response(
      JSON.stringify({ fallback: true, mode: 'local', lastStatus }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch {
    return new Response(JSON.stringify({ fallback: true, mode: 'local' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}
