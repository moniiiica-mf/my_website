"use client";

import { useEffect, useRef, useState } from "react";
import "./chat.css";

type Msg = { role: "user" | "assistant"; content: string };

type Props = {
  name: string;
  greeting: string;
  suggestions: string[];
  onClose?: () => void;
  /** Placeholder subject, e.g. "Monica". */
  subject: string;
  /** Asked automatically when the panel opens (e.g. from the launcher bubble). */
  initialQuestion?: string;
};

export default function ChatPanel({ name, greeting, suggestions, onClose, subject, initialQuestion }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const askedInitial = useRef(false);
  useEffect(() => {
    if (initialQuestion && !askedInitial.current) {
      askedInitial.current = true;
      send(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ask once on open
  }, [initialQuestion]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: ctrl.signal,
      });
      if (!res.body) throw new Error("No response");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: acc }]);
      }
      if (!acc.trim()) {
        setMessages([...history, { role: "assistant", content: "Sorry, I didn't catch that." }]);
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessages([
          ...history,
          { role: "assistant", content: "Sorry, I couldn't connect. Please try again." },
        ]);
      }
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    setBusy(false);
  }

  return (
    <div className="chat">
      <div className="chat-head">
        <span className="chat-title">{name}</span>
        <div className="chat-actions">
          <button type="button" onClick={reset} aria-label="Reset conversation" title="Reset">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {onClose && (
            <button type="button" onClick={onClose} aria-label={`Close ${name}`} title="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="chat-body" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p className="chat-greeting">{greeting}</p>
            <ul className="chat-suggestions">
              {suggestions.filter(Boolean).map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => send(s)}>
                    <span aria-hidden>↳</span> {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="chat-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg chat-msg-${m.role}`}>
                {m.content || (busy && i === messages.length - 1 ? <span className="chat-typing" /> : null)}
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${subject}…`}
          maxLength={2000}
          aria-label={`Ask ${name} a question`}
        />
        <button type="submit" disabled={!input.trim() || busy} aria-label="Send">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M7 12V2M2.5 6.5L7 2l4.5 4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </div>
  );
}
