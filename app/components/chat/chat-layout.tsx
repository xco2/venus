"use client";

import { useEffect } from "react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { EmptyChatState } from "./empty-chat-state";
import { ChatInput, type UploadedAttachment } from "./chat-input";
import { MessageRenderer } from "./message-renderer";
import { ChatLayoutMobile } from "./chat-layout-mobile";
import { useMobile } from "@/app/hooks/use-mobile";
import type { LanguageModelUsage } from "ai";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";

import { CanvasSidebar } from "./canvas-sidebar";
import { GalleryProvider, useGallery } from "@/app/contexts/gallery-context";

interface ChatLayoutProps {
  messages: any[];
  status: string;
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (
    message: PromptInputMessage,
    attachments: UploadedAttachment[]
  ) => void;
  model: string;
  onModelChange: (value: string) => void;
  webSearch: boolean;
  onWebSearchToggle: () => void;
  error?: Error | undefined;
  isLoadingChat?: boolean;
  hasChatId?: boolean;
  onRegenerate?: () => void;
  onStop?: () => void;
  usage?: LanguageModelUsage;
}

// 1. 创建一个内部组件：负责实际的 UI 渲染和逻辑，因为它在 Provider 内部，所以可以使用 useGallery Hook
function ChatLayoutContent({
  messages,
  status,
  input,
  onInputChange,
  onSubmit,
  model,
  onModelChange,
  webSearch,
  onWebSearchToggle,
  error,
  isLoadingChat,
  hasChatId,
  onRegenerate,
  onStop,
  usage,
}: ChatLayoutProps) {
  const isMobile = useMobile();
  const { setImages, setIsOpen } = useGallery(); // 这里可以安全使用了

  // 2. 核心逻辑：监听消息变化，处理 search_images 工具调用的结果
  useEffect(() => {
    if (!messages || messages.length === 0) return;

    const latestMessage = messages[messages.length - 1];

    // 调试日志
    console.log('[Gallery] Latest message:', latestMessage);

    // 检查最新消息是否有工具调用的部分
    if (latestMessage.parts && Array.isArray(latestMessage.parts)) {
      console.log('[Gallery] Message parts:', latestMessage.parts);

      // 查找 search_images 工具的 result 部分
      // 实际格式：type: 'tool-search_images'，而不是 toolName 属性
      const toolResultPart = latestMessage.parts.find(
        (part: any) =>
          part.type === 'tool-search_images' || // 主要检查：type 完全匹配
          ((part.type === 'tool-result' || part.type === 'tool-call') &&
           part.toolName === 'search_images')
      );

      console.log('[Gallery] Tool result part:', toolResultPart);

      // 当找到工具调用结果时
      if (toolResultPart && (toolResultPart.output || toolResultPart.result)) {
        const result = toolResultPart.output || toolResultPart.result;

        console.log('[Gallery] Tool result:', result);

        // 确保 result 包含 images 数组
        if (result && result.images && Array.isArray(result.images)) {
          console.log('[Gallery] Setting images:', result.images.length, 'images');
          setImages(result.images);
          setIsOpen(true); // 自动打开 Canvas
        }
      }
    }
  }, [messages, setImages, setIsOpen]);

  // 移动端布局
  if (isMobile) {
    return (
      <ChatLayoutMobile
        messages={messages}
        status={status}
        input={input}
        onInputChange={onInputChange}
        onSubmit={onSubmit}
        model={model}
        onModelChange={onModelChange}
        webSearch={webSearch}
        onWebSearchToggle={onWebSearchToggle}
        error={error}
        isLoadingChat={isLoadingChat}
        hasChatId={hasChatId}
        onRegenerate={onRegenerate}
        onStop={onStop}
        usage={usage}
      />
    );
  }

  // 加载状态
  if (
    isLoadingChat &&
    (!messages || messages.length === 0) &&
    (!hasChatId || (Array.isArray(messages) && messages.length === 0))
  ) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500 dark:text-gray-400">加载中...</div>
      </div>
    );
  }

  // 空状态：没有消息时显示
  if (!messages || messages.length === 0) {
    return (
      <div className="flex h-full w-full overflow-hidden">
        {/* 左侧区域：包含 EmptyChatState 和输入框 */}
        <div className="flex-1 flex flex-col h-full min-w-0 relative bg-background">
          <EmptyChatState />
          <div className="shrink-0 flex-none w-full max-w-3xl mx-auto px-4 pb-8">
            <ChatInput
              input={input}
              onInputChange={onInputChange}
              onSubmit={onSubmit}
              model={model}
              onModelChange={onModelChange}
              webSearch={webSearch}
              onWebSearchToggle={onWebSearchToggle}
              isLoading={status === "submitted" || status === "streaming"}
              onStop={onStop}
              usage={usage}
            />
          </div>
        </div>
        {/* 右侧区域：Canvas */}
        <CanvasSidebar />
      </div>
    );
  }

  // 正常聊天状态
  return (
    <div className="flex h-full w-full overflow-hidden">
      
      {/* 左侧主聊天区域 */}
      <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 relative bg-background">
        
        {/* 错误提示区 */}
        {error && (
          <div className="shrink-0 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg mx-auto max-w-4xl mb-4 mt-4 z-20">
            <p className="font-semibold">流式输出错误</p>
            <p className="text-sm mt-1">
              {error.message || "发生未知错误，请重试"}
            </p>
          </div>
        )}

        {/* 消息列表区 */}
        <Conversation className="flex-1 min-h-0">
          <ConversationContent className="max-w-4xl mx-auto prose">
            <MessageRenderer
              messages={messages}
              status={status}
              onRegenerate={onRegenerate}
            />
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        {/* 底部输入框区 */}
        <div className="shrink-0 flex-none w-full max-w-4xl mx-auto px-4 pb-4 bg-gradient-to-t from-background via-background to-transparent pt-6 z-30 relative">
          <ChatInput
            input={input}
            onInputChange={onInputChange}
            onSubmit={onSubmit}
            isLoading={status === "submitted" || status === "streaming"}
            model={model}
            onModelChange={onModelChange}
            webSearch={webSearch}
            onWebSearchToggle={onWebSearchToggle}
            onStop={onStop}
            usage={usage}
          />
          <div className="text-center text-xs text-muted-foreground mt-2">
            AI 可能会犯错。请核对重要信息。
          </div>
        </div>
      </div>

      {/* 右侧 Canvas 侧边栏 */}
      <CanvasSidebar />
      
    </div>
  );
}

// 3. 导出的主组件：仅负责提供 Context，将 props 透传给内部组件
export function ChatLayout(props: ChatLayoutProps) {
  return (
    <GalleryProvider>
      <ChatLayoutContent {...props} />
    </GalleryProvider>
  );
}