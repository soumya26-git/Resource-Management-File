export type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

export type AIChatState = {
  isOpen: boolean;
  chatDraft: string;
  chatMessages: ChatMessage[];
};

const predefinedReply =
  "Thanks for your question. This AI Chat panel is a guided demo for the RM Dashboard. I can provide predefined help on supply, demand, hiring, skill gaps, and delivery mix workflows.";

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatText = (value: string): string => escapeHtml(value).replace(/\r?\n/g, "<br />");

const botIcon = (className: string): string => `
  <svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 3a1 1 0 0 1 1 1v2h2.6A3.4 3.4 0 0 1 19 9.4V15a3.4 3.4 0 0 1-3.4 3.4H8.4A3.4 3.4 0 0 1 5 15V9.4A3.4 3.4 0 0 1 8.4 6H11V4a1 1 0 0 1 1-1Zm3.6 5H8.4c-.77 0-1.4.63-1.4 1.4V15c0 .77.63 1.4 1.4 1.4h7.2c.77 0 1.4-.63 1.4-1.4V9.4c0-.77-.63-1.4-1.4-1.4ZM9.5 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm5 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM4 10a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0v-3a1 1 0 0 1 1-1Zm16 0a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0v-3a1 1 0 0 1 1-1Z" fill="currentColor"/>
  </svg>
`;

const sendIcon = (): string => `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M20.4 4.6a1 1 0 0 0-1.02-.24L4.92 9.44a1 1 0 0 0 .06 1.9l5.66 1.68 1.68 5.66a1 1 0 0 0 1.9.06l5.08-14.46a1 1 0 0 0-.24-1.02Zm-6.94 11.02-.98-3.3a1 1 0 0 0-.68-.68l-3.3-.98 8.58-3.01-3.62 7.97Z" fill="currentColor"/>
  </svg>
`;

const renderTranscript = (messages: ChatMessage[]): string => `
  <div class="ai-chat-transcript" data-ai-chat-transcript>
    ${messages
      .map(
        (message) => `
      <article class="ai-chat-message ${message.role}" data-chat-role="${message.role}">
        <div class="ai-chat-bubble">
          ${formatText(message.text)}
        </div>
      </article>
    `,
      )
      .join("")}
  </div>
`;

const renderEmptyState = (): string => `
  <div class="ai-chat-empty-state">
    <div class="ai-chat-empty-icon">
      ${botIcon("ai-chat-empty-bot")}
    </div>
    <h3>How can I help you today?</h3>
    <p>Ask about supply, demand, hiring, skill gaps, or delivery mix workflows.</p>
  </div>
`;

export const getDefaultAIChatState = (): AIChatState => ({
  isOpen: false,
  chatDraft: "",
  chatMessages: [],
});

export const getAIChatReply = (): string => predefinedReply;

export const renderAIChat = (state: AIChatState): string => `
  <div class="ai-chat-shell${state.isOpen ? " is-open" : ""}">
    <button class="ai-chat-launcher${state.isOpen ? " is-hidden" : ""}" type="button" data-ai-chat-open>
      ${botIcon("ai-chat-launcher-icon")}
      <span>Chat</span>
    </button>
    <div class="ai-chat-overlay${state.isOpen ? " is-open" : ""}" aria-hidden="${state.isOpen ? "false" : "true"}">
      <aside class="ai-chat-drawer" role="dialog" aria-modal="true" aria-label="AI Chat">
        <header class="ai-chat-header">
          <div class="ai-chat-title">
            ${botIcon("ai-chat-title-icon")}
            <span>AI Chat</span>
          </div>
          <button class="ai-chat-close-btn" type="button" data-ai-chat-close>Close</button>
        </header>
        <div class="ai-chat-body">
          ${state.chatMessages.length ? renderTranscript(state.chatMessages) : renderEmptyState()}
        </div>
        <footer class="ai-chat-composer">
          <div class="ai-chat-input-shell">
            <textarea
              class="ai-chat-input"
              data-ai-chat-input
              placeholder="Message AI Chat..."
              rows="1"
            >${escapeHtml(state.chatDraft)}</textarea>
            <button
              class="ai-chat-send-btn"
              type="button"
              data-ai-chat-send
              ${state.chatDraft.trim() ? "" : "disabled"}
              aria-label="Send message"
            >
              ${sendIcon()}
            </button>
          </div>
          <p class="ai-chat-hint">Press Enter to send, Shift+Enter for a new line</p>
        </footer>
      </aside>
    </div>
  </div>
`;
