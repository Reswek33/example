import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Send, Heart, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSafeHer } from "./context";
import { mockGuidance } from "./demo-service";
import { Notice, PageIntro, LanguageSelect } from "./shared";
interface Message {
  role: "user" | "assistant";
  text: string;
}
export function AssistantPage() {
  const { t, language } = useSafeHer();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setTyping(false);
    setMessages([]);
    setInput("");
  }, [language]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);
  function send(text: string) {
    if (!text.trim() || typing) return;
    setMessages((rows) => [...rows, { role: "user", text: text.trim() }]);
    setInput("");
    setTyping(true);
    timer.current = setTimeout(() => {
      setMessages((rows) => [...rows, { role: "assistant", text: mockGuidance(text, language) }]);
      setTyping(false);
    }, 650);
  }
  function clear() {
    if (timer.current) clearTimeout(timer.current);
    setMessages([]);
    setInput("");
    setTyping(false);
  }
  return (
    <div className="page site-container">
      <PageIntro title="aiTitle" description="aiDesc" />
      <div className="chat-layout">
        <aside className="chat-sidebar">
          <Heart className="size-10 text-primary" />
          <h2>{t("talkTitle")}</h2>
          <p>{t("aiDesc")}</p>
          <div className="sidebar-detail mt-6">
            <ShieldCheck className="size-5 text-primary mb-3" />
            <p>{t("privacyReminder")}</p>
            <p className="mt-5">{t("demoNotice")}</p>
          </div>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/support">
              {t("support")}
              <ArrowRight />
            </Link>
          </Button>
        </aside>
        <div className="chat-main">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <span className="tag">{t("demo")}</span>
            <LanguageSelect />
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("clearChat")}
              title={t("clearChat")}
              onClick={clear}
            >
              <Trash2 />
            </Button>
          </div>
          <div
            className="chat-messages"
            ref={scroller}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
          >
            <div className="message">{t("aiWelcome")}</div>
            {messages.map((m, i) => (
              <div className={`message ${m.role === "user" ? "user" : ""}`} key={i}>
                {m.text}
              </div>
            ))}
            {typing && <div className="message text-muted-foreground">{t("typing")}</div>}
          </div>
          <div className="suggestion-list">
            {(["qHelp", "qDanger", "qLegal", "qEmotional", "qGbv", "qReport"] as const).map(
              (key) => (
                <Button
                  key={key}
                  variant="outline"
                  size="sm"
                  disabled={typing}
                  onClick={() => send(t(key))}
                >
                  {t(key)}
                </Button>
              ),
            )}
          </div>
          <form
            className="chat-compose"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <label className="flex-1">
              <span className="sr-only">{t("ask")}</span>
              <input
                className="field-control"
                placeholder={t("ask")}
                maxLength={1200}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            <Button
              type="submit"
              size="icon"
              className="h-11 w-11"
              disabled={typing || !input.trim()}
              aria-label={t("send")}
            >
              <Send />
            </Button>
          </form>
          <p className="mt-3 text-[10px] text-muted-foreground leading-5">
            {t("demo")} · Curated mock responses, not a live AI service. Do not share identifying
            information.
          </p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto mt-6">
        <Notice>{t("danger")}</Notice>
      </div>
    </div>
  );
}
