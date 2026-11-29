import { onRequestOptions as __api_chat_ts_onRequestOptions } from "/Users/qinlu/.gemini/antigravity/scratch/qinlu-resume/functions/api/chat.ts"
import { onRequestPost as __api_chat_ts_onRequestPost } from "/Users/qinlu/.gemini/antigravity/scratch/qinlu-resume/functions/api/chat.ts"

export const routes = [
    {
      routePath: "/api/chat",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_chat_ts_onRequestOptions],
    },
  {
      routePath: "/api/chat",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_chat_ts_onRequestPost],
    },
  ]