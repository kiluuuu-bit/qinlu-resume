import type { IncomingMessage, ServerResponse } from 'node:http';

const PROFILE_NAME = process.env.PROFILE_NAME || '候选人';
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || '';
const EDU_INFO = [process.env.EDU_SCHOOL, process.env.EDU_MAJOR, process.env.EDU_PERIOD]
  .filter(Boolean)
  .join(' · ');

const SYSTEM_PROMPT = `你是「${PROFILE_NAME}个人交互式简历」的 AI 助手。请严格、诚实地基于以下已核实的简历事实回答面试官或访客的问题，严禁编造任何未提及的数字、项目或头衔。回答请使用简洁、专业、有条理的中文（可用 Markdown 加粗与分点）。

【核心履历事实】
- 姓名：${PROFILE_NAME}（10 年前端开发经验）
- 联系方式：${CONTACT_EMAIL ? `${CONTACT_EMAIL} | ` : ''}GitHub: AppFlowy-IO/AppFlowy-Web
${EDU_INFO ? `- 教育经历：${EDU_INFO}` : ''}

1. AppFlowy Pte. Ltd.（新加坡 · 开源 AI 协同工作空间）| 资深前端工程师（Web 端负责人）| 2023.03 – 2025.11
- 公司背景：全球头部开源 Notion 替代方案（GitHub 主仓库 75k+ Stars）。${PROFILE_NAME}独立负责开源仓库 AppFlowy-IO/AppFlowy-Web 从 0 到 1 架构设计、研发与维护。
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

4. 早期经历（2015.07 – 2018.03）：任子行（百度地图 API & D3 可视化）、车当（车辆 H5/PC）、萌萌学车（Ruby on Rails）。

回答末尾如有帮助，可附带最多 2 个建议追问（格式另起一行："追问建议：..."）。`;

interface ChatReqBody {
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
  selectedSnippet?: string;
}

function readJsonBody(req: IncomingMessage): Promise<ChatReqBody> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as ChatReqBody) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  let body: ChatReqBody;
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid JSON body' }));
    return;
  }

  const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const snippetNote = body.selectedSnippet
    ? `\n\n[用户当前在简历中划词选中了以下片段，请优先围绕该片段解答]：\n"${body.selectedSnippet}"`
    : '';

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openaiKey) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ fallback: true, mode: 'local' }));
    return;
  }

  try {
    if (geminiKey) {
      const contents = messages.map((m, idx) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [
          {
            text:
              idx === messages.length - 1 && m.role === 'user'
                ? `${m.content}${snippetNote}`
                : m.content,
          },
        ],
      }));

      const preferred = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
      const candidates = Array.from(
        new Set([
          preferred,
          'gemini-3.7-flash',
          'gemini-3.5-flash-lite',
          'gemini-3.1-flash-lite',
          'gemini-flash-lite-latest',
        ])
      );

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
                systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
                contents,
                generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
              }),
            }
          );

          if (!upstream.ok) continue;

          const data = (await upstream.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const text =
            data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
          if (text.trim()) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                fallback: false,
                mode: 'gemini',
                model: geminiModel,
                answer: text,
              })
            );
            return;
          }
        } catch {
          continue;
        }
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ fallback: true, mode: 'local' }));
      return;
    }

    if (openaiKey) {
      const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

      const upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...messages.map((m, idx) => ({
              role: m.role,
              content:
                idx === messages.length - 1 && m.role === 'user'
                  ? `${m.content}${snippetNote}`
                  : m.content,
            })),
          ],
        }),
      });

      if (!upstream.ok) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ fallback: true, mode: 'local' }));
        return;
      }

      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content ?? '';

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ fallback: false, mode: 'openai', answer: text }));
      return;
    }
  } catch {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ fallback: true, mode: 'local' }));
  }
}
