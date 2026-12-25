"use client";

import { FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle, Bot, Check, ChevronDown, Code2, Command, Copy, Menu,
  MessageSquare, Moon, MoreHorizontal, Pencil, Plus, RotateCcw, Send, Sparkles,
  Sun, Trash2, X,
} from "lucide-react";

type Role = "user" | "assistant";
type Message = { role: Role; content: string; createdAt: number };
type Conversation = { id: string; title: string; updatedAt: number; messages: Message[] };
type Language = "English" | "Sorani Kurdish" | "Arabic";

function isConversation(value: unknown): value is Conversation {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Conversation>;
  return typeof candidate.id === "string"
    && typeof candidate.title === "string"
    && typeof candidate.updatedAt === "number"
    && Array.isArray(candidate.messages)
    && candidate.messages.every((message: unknown) =>
      !!message
      && typeof message === "object"
      && ((message as Message).role === "user" || (message as Message).role === "assistant")
      && typeof (message as Message).content === "string"
      && typeof (message as Message).createdAt === "number");
}

const STORAGE_KEY = "sorix-ai-conversations-v1";
const THEME_KEY = "sorix-ai-dark-v1";
const LANGUAGE_KEY = "sorix-ai-language-v1";
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8000"
    : "https://websitebuilder-production-f80a9ce9.up.railway.app")
).replace(/\/+$/, "");

const suggestions = [
  { icon: Sparkles, title: "Learn something", prompt: "Explain how neural networks learn, with a simple example." },
  { icon: Code2, title: "Write some code", prompt: "Write a Python function that checks whether a string is a palindrome, with tests." },
  { icon: MessageSquare, title: "Translate or summarize", prompt: "Help me translate or summarize a piece of text. I will paste it next." },
  { icon: Bot, title: "Think it through", prompt: "Help me make a practical plan to learn a new skill in 30 days." },
];

async function askSorix(messages: Message[], language: Language): Promise<string> {
  const context: Message[] = [];
  let contextSize = 0;
  for (const message of [...messages].reverse()) {
    if (context.length >= 30 || contextSize + message.content.length > 28000) break;
    context.unshift(message);
    contextSize += message.content.length;
  }
  if (context[context.length - 1]?.role !== "user") {
    throw new Error("The latest user message is missing. Please send your message again.");
  }
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: context.map(({ role, content }) => ({ role, content })),
        language,
      }),
      signal: AbortSignal.timeout(120_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("That response took too long. Please try again.");
    }
    throw new Error("Could not reach the AI service. Check your connection and confirm the backend allows this site's origin in CORS settings.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = payload?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item: { msg?: string }) => item.msg).join(". ")
      : detail;
    throw new Error(message || `The AI service returned HTTP ${response.status}.`);
  }
  if (!payload || typeof payload.message !== "string" || !payload.message.trim()) {
    throw new Error("The AI service returned an empty or unexpected response.");
  }
  return payload.message;
}

export default function ChatAssistant() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [dark, setDark] = useState(true);
  const [language, setLanguage] = useState<Language>("English");
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(isConversation)) {
          setConversations(parsed);
        } else {
          setError("Saved conversations have an invalid format and were not loaded.");
        }
      }
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme !== null) setDark(savedTheme === "true");
      const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
      if (savedLanguage === "English" || savedLanguage === "Sorani Kurdish" || savedLanguage === "Arabic") {
        setLanguage(savedLanguage);
      }
    } catch {
      setError("Saved conversations could not be loaded from this browser.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
      localStorage.setItem(THEME_KEY, String(dark));
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      setError("Could not save this conversation. Your browser storage may be full.");
    }
  }, [conversations, dark, language, loaded]);

  const activeConversation = conversations.find(conversation => conversation.id === activeId);
  const messages = activeConversation?.messages ?? [];
  const filteredConversations = useMemo(
    () => conversations.filter(conversation => conversation.title.toLowerCase().includes(query.toLowerCase())),
    [conversations, query],
  );
  const isRtl = language !== "English";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        newChat();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function newChat() {
    setActiveId(null);
    setInput("");
    setError("");
    setMobileSidebar(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function updateConversation(id: string, update: (conversation: Conversation) => Conversation) {
    setConversations(current => current.map(conversation => conversation.id === id ? update(conversation) : conversation));
  }

  async function sendMessage(event?: FormEvent, suggested?: string) {
    event?.preventDefault();
    const text = (suggested ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setError("");
    const id = activeId ?? crypto.randomUUID();
    const timestamp = Date.now();
    const userMessage: Message = { role: "user", content: text, createdAt: timestamp };
    const priorMessages = activeConversation?.messages ?? [];
    const nextMessages = [...priorMessages, userMessage];
    if (!activeConversation) {
      setActiveId(id);
      setConversations(current => [{
        id,
        title: text.length > 48 ? `${text.slice(0, 48).trim()}…` : text,
        updatedAt: timestamp,
        messages: nextMessages,
      }, ...current]);
    } else {
      updateConversation(id, conversation => ({ ...conversation, updatedAt: timestamp, messages: nextMessages }));
    }
    setLoading(true);
    try {
      const answer = await askSorix(nextMessages, language);
      updateConversation(id, conversation => ({
        ...conversation,
        updatedAt: Date.now(),
        messages: [...conversation.messages, { role: "assistant", content: answer, createdAt: Date.now() }],
      }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The AI request failed. Please try again.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function regenerate() {
    if (!activeConversation || loading) return;
    const previousAnswer = messages[messages.length - 1];
    if (!previousAnswer || previousAnswer.role !== "assistant") return;
    const previous = messages.slice(0, -1);
    if (previous[previous.length - 1]?.role !== "user") return;
    updateConversation(activeConversation.id, conversation => ({ ...conversation, messages: previous }));
    setError("");
    setLoading(true);
    try {
      const answer = await askSorix(previous, language);
      updateConversation(activeConversation.id, conversation => ({
        ...conversation,
        updatedAt: Date.now(),
        messages: [...conversation.messages, { role: "assistant", content: answer, createdAt: Date.now() }],
      }));
    } catch (requestError) {
      updateConversation(activeConversation.id, conversation => ({
        ...conversation,
        messages: [...conversation.messages, previousAnswer],
      }));
      setError(requestError instanceof Error ? requestError.message : "The AI request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function renameConversation(conversation: Conversation) {
    const title = window.prompt("Rename conversation", conversation.title)?.trim();
    if (title) updateConversation(conversation.id, current => ({ ...current, title: title.slice(0, 100) }));
    setMenuId(null);
  }

  function deleteConversation(id: string) {
    setConversations(current => current.filter(conversation => conversation.id !== id));
    if (activeId === id) setActiveId(null);
    setMenuId(null);
  }

  async function copyText(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  function handleInputKey(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  const shell = dark ? "bg-[#0b0c0f] text-[#ececf1]" : "bg-white text-[#202123]";
  const sidebar = dark ? "bg-[#111216] border-white/[.08]" : "bg-[#f9f9f9] border-black/[.08]";
  const muted = dark ? "text-[#a1a1aa]" : "text-[#686a70]";
  const panel = dark ? "bg-[#1a1b20] border-white/[.08]" : "bg-white border-black/[.1]";

  return (
    <main className={`flex h-[100dvh] overflow-hidden ${shell}`}>
      {mobileSidebar && <button aria-label="Close conversation menu" onClick={() => setMobileSidebar(false)} className="fixed inset-0 z-30 bg-black/50 md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[280px] -translate-x-full flex-col border-r p-3 transition-transform md:static md:translate-x-0 ${sidebar} ${mobileSidebar ? "translate-x-0" : ""}`}>
        <div className="mb-5 flex items-center justify-between px-2 pt-1">
          <Link href="/" className="flex items-center gap-2.5" aria-label="App World Sorix home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white"><Command size={19} /></span>
            <span><span className="block text-sm font-bold tracking-wide">APP WORLD <span className="text-indigo-400">SORIX</span></span><span className={`block text-[9px] tracking-[.2em] ${muted}`}>AI ASSISTANT</span></span>
          </Link>
          <button type="button" aria-label="Close sidebar" onClick={() => setMobileSidebar(false)} className="rounded-lg p-2 hover:bg-black/5 md:hidden"><X size={17} /></button>
        </div>
        <button type="button" onClick={newChat} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-medium transition hover:bg-indigo-500/10 ${dark ? "border-white/10" : "border-black/10"}`}>
          <Plus size={17} className="text-indigo-400" /> New chat <span className={`ml-auto text-[10px] ${muted}`}>⌘ K</span>
        </button>
        <label className={`mt-4 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${dark ? "bg-white/[.04]" : "bg-black/[.04]"}`}>
          <SearchIcon />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search conversations" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-current/50" />
        </label>
        <div className={`mb-2 mt-5 px-2 text-[10px] font-semibold uppercase tracking-[.16em] ${muted}`}>Recent</div>
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto" aria-label="Conversation history">
          {filteredConversations.map(conversation => (
            <div key={conversation.id} className="group relative">
              <button type="button" onClick={() => { setActiveId(conversation.id); setError(""); setMobileSidebar(false); }} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 pr-9 text-left text-xs ${activeId === conversation.id ? (dark ? "bg-white/[.09]" : "bg-black/[.07]") : "hover:bg-black/[.05]"}`}>
                <MessageSquare size={14} className="shrink-0 opacity-60" /><span className="truncate">{conversation.title}</span>
              </button>
              <button type="button" aria-label={`Conversation actions for ${conversation.title}`} onClick={() => setMenuId(menuId === conversation.id ? null : conversation.id)} className="absolute right-1 top-1.5 rounded p-1 opacity-70 hover:bg-black/10 md:opacity-0 md:group-hover:opacity-100"><MoreHorizontal size={16} /></button>
              {menuId === conversation.id && <div className={`absolute right-1 top-9 z-20 w-40 rounded-xl border p-1 shadow-xl ${panel}`}>
                <button onClick={() => renameConversation(conversation)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs hover:bg-black/5"><Pencil size={13} /> Rename</button>
                <button onClick={() => deleteConversation(conversation.id)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-rose-400 hover:bg-black/5"><Trash2 size={13} /> Delete</button>
              </div>}
            </div>
          ))}
          {filteredConversations.length === 0 && <p className={`px-2.5 py-3 text-xs ${muted}`}>{query ? "No matching conversations." : "Your conversations will appear here."}</p>}
        </nav>
        <div className={`mt-3 border-t pt-3 ${dark ? "border-white/[.08]" : "border-black/[.08]"}`}>
          <label className={`mb-2 flex items-center justify-between px-2 text-[11px] ${muted}`}>Response language
            <span className="relative flex items-center">
              <select value={language} onChange={event => setLanguage(event.target.value as Language)} className={`appearance-none rounded-lg border py-1.5 pl-2 pr-7 text-[11px] outline-none ${dark ? "border-white/10 bg-[#18191e]" : "border-black/10 bg-white"}`}>
                <option>English</option><option>Sorani Kurdish</option><option>Arabic</option>
              </select><ChevronDown size={12} className="pointer-events-none absolute right-2" />
            </span>
          </label>
          <div className="flex items-center gap-2 rounded-lg px-2 py-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-[10px] font-bold text-white">AW</span>
            <span className="flex-1 text-xs font-medium">App World Sorix</span>
            <button type="button" onClick={() => setDark(value => !value)} title={dark ? "Switch to light mode" : "Switch to dark mode"} className="rounded-lg p-2 hover:bg-black/5">{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
          <Link href="/studio/" className={`mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${muted} hover:bg-black/5`}><Command size={14} /> Website Studio</Link>
          <p className={`px-2.5 pb-1 pt-2 text-[10px] ${muted}`}>Chats are saved in this browser.</p>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className={`flex h-14 shrink-0 items-center justify-between border-b px-3 sm:px-5 ${dark ? "border-white/[.08]" : "border-black/[.08]"}`}>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Open conversation menu" onClick={() => setMobileSidebar(true)} className="rounded-lg p-2 hover:bg-black/5 md:hidden"><Menu size={18} /></button>
            <div className="flex items-center gap-2 text-sm font-semibold">Sorix <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold text-indigo-400">AI</span></div>
          </div>
          <div className={`hidden text-xs sm:block ${muted}`}>Ask anything. Learn, write, translate, or code.</div>
          <button type="button" onClick={newChat} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs hover:bg-black/5 md:hidden`}><Plus size={15} /> New</button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 py-12">
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-indigo-400"><Sparkles size={24} /></div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">What can I help with?</h1>
              <p className={`mt-3 max-w-xl text-sm leading-6 ${muted}`}>Ask a question, explore an idea, write or translate something, or work through a coding problem. Sorix keeps the context of your conversation.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {suggestions.map(({ icon: Icon, title, prompt }) => <button key={title} type="button" onClick={() => void sendMessage(undefined, prompt)} className={`rounded-2xl border p-4 text-left transition hover:border-indigo-500/40 hover:bg-indigo-500/[.04] ${panel}`}><span className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/10 text-indigo-400"><Icon size={16} /></span><span className="block text-sm font-medium">{title}</span><span className={`mt-1 block text-xs leading-5 ${muted}`}>{prompt}</span></button>)}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl px-4 pb-8 pt-7 sm:px-6">
              {messages.map((message, index) => (
                <article key={`${message.createdAt}-${index}`} className={`group mb-7 flex gap-3 sm:gap-4 ${message.role === "user" ? "justify-end" : ""}`}>
                  {message.role === "assistant" && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-indigo-400"><Sparkles size={16} /></span>}
                  <div className={`min-w-0 ${message.role === "user" ? "max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[80%]" : "flex-1 pt-1"} ${message.role === "user" ? (dark ? "bg-[#22242b]" : "bg-[#f4f4f4]") : ""}`} dir={isRtl ? "rtl" : "auto"}>
                    {message.role === "assistant" ? <MarkdownContent content={message.content} dark={dark} /> : <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>}
                    {message.role === "assistant" && <div className="mt-3 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <button type="button" onClick={() => void copyText(message.content, index)} title="Copy response" className={`rounded-md p-1.5 hover:bg-black/5 ${muted}`}>{copied === index ? <Check size={14} /> : <Copy size={14} />}</button>
                      {index === messages.length - 1 && <button type="button" onClick={() => void regenerate()} title="Regenerate response" disabled={loading} className={`rounded-md p-1.5 hover:bg-black/5 disabled:opacity-40 ${muted}`}><RotateCcw size={14} /></button>}
                    </div>}
                  </div>
                  {message.role === "user" && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-500 text-white"><span className="text-[11px] font-bold">You</span></span>}
                </article>
              ))}
              {loading && <div className="mb-6 flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-500/10 text-indigo-400"><Sparkles size={16} className="animate-pulse" /></span><span className={`text-sm ${muted}`}>Sorix is thinking…</span></div>}
              <div ref={endRef} />
            </div>
          )}
        </div>
        <div className={`shrink-0 px-3 pb-3 pt-2 sm:px-5 sm:pb-5`}>
          <div className="mx-auto max-w-3xl">
            {error && <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-400"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span className="flex-1">{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={14} /></button></div>}
            <form onSubmit={event => void sendMessage(event)} className={`rounded-2xl border p-2 shadow-lg ${panel} ${dark ? "shadow-black/20" : "shadow-black/[.05]"}`}>
              <textarea ref={inputRef} value={input} onChange={event => setInput(event.target.value)} onKeyDown={handleInputKey} placeholder="Message Sorix…" rows={1} maxLength={12000} aria-label="Message Sorix" className="max-h-44 min-h-11 w-full resize-y bg-transparent px-3 py-3 text-sm leading-6 outline-none placeholder:text-current/45" />
              <div className="flex items-center justify-between px-1 pb-1">
                <p className={`px-2 text-[10px] ${muted}`}>Shift + Enter for a new line</p>
                <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"><Send size={16} /></button>
              </div>
            </form>
            <p className={`mt-2 text-center text-[10px] ${muted}`}>AI can make mistakes. Check important information.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 opacity-50" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
}

function MarkdownContent({ content, dark }: { content: string; dark: boolean }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }
    const fence = line.match(/^\s*```([\w.+-]*)\s*$/);
    if (fence) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) codeLines.push(lines[index++]);
      if (index < lines.length) index += 1;
      blocks.push(<CodeBlock key={key++} code={codeLines.join("\n")} language={fence[1] || "code"} dark={dark} />);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const HeadingTag = `h${Math.min(heading[1].length + 1, 5)}` as "h2" | "h3" | "h4" | "h5";
      blocks.push(<HeadingTag key={key++} className="mb-2 mt-5 font-semibold">{inlineMarkdown(heading[2])}</HeadingTag>);
      index += 1;
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items: ReactNode[] = [];
      while (index < lines.length && (ordered ? /^\s*\d+[.)]\s+/.test(lines[index]) : /^\s*[-*+]\s+/.test(lines[index]))) {
        items.push(<li key={items.length}>{inlineMarkdown(lines[index].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ""))}</li>);
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(<ListTag key={key++} className={`mb-3 list-outside space-y-1 pl-6 ${ordered ? "list-decimal" : "list-disc"}`}>{items}</ListTag>);
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      blocks.push(<blockquote key={key++} className={`mb-3 border-l-2 border-indigo-400 pl-3 italic ${dark ? "text-slate-300" : "text-slate-600"}`}>{inlineMarkdown(line.replace(/^\s*>\s?/, ""))}</blockquote>);
      index += 1;
      continue;
    }
    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^\s*```/.test(lines[index]) && !/^(#{1,4})\s+/.test(lines[index]) && !/^\s*[-*+]\s+/.test(lines[index]) && !/^\s*\d+[.)]\s+/.test(lines[index]) && !/^\s*>/.test(lines[index])) {
      paragraph.push(lines[index++].trim());
    }
    blocks.push(<p key={key++} className="mb-3 whitespace-pre-wrap leading-7 last:mb-0">{inlineMarkdown(paragraph.join(" "))}</p>);
  }
  return <div className="text-sm leading-7">{blocks}</div>;
}

function inlineMarkdown(text: string): ReactNode[] {
  const expression = /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  const output: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(expression)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (start > last) output.push(text.slice(last, start));
    if (value.startsWith("**") || value.startsWith("__")) output.push(<strong key={start}>{value.slice(2, -2)}</strong>);
    else if (value.startsWith("~~")) output.push(<del key={start}>{value.slice(2, -2)}</del>);
    else if (value.startsWith("`")) output.push(<code key={start} className="rounded bg-black/10 px-1 py-0.5 font-mono text-[.9em]">{value.slice(1, -1)}</code>);
    else if (value.startsWith("*") || value.startsWith("_")) output.push(<em key={start}>{value.slice(1, -1)}</em>);
    else {
      const link = value.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (link) output.push(<a key={start} href={link[2]} target="_blank" rel="noreferrer" className="text-indigo-400 underline">{link[1]}</a>);
    }
    last = start + value.length;
  }
  if (last < text.length) output.push(text.slice(last));
  return output;
}

function CodeBlock({ code, language, dark }: { code: string; language: string; dark: boolean }) {
  const [copied, setCopied] = useState(false);
  const pieces = code.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/.*|#[^\n]*|\b(?:async|await|break|case|catch|class|const|continue|def|else|elif|export|extends|false|for|from|function|if|import|in|interface|let|new|null|print|return|self|static|throw|true|try|type|var|while|yield|public|private|void|int|string|boolean)\b|\b\d+(?:\.\d+)?\b)/g);
  return (
    <div dir="ltr" className={`my-4 overflow-hidden rounded-xl border ${dark ? "border-white/10 bg-[#101115]" : "border-black/10 bg-[#f7f7f8]"}`}>
      <div className={`flex items-center justify-between border-b px-3 py-2 text-[10px] ${dark ? "border-white/10 text-slate-400" : "border-black/10 text-slate-500"}`}>
        <span className="font-mono">{language}</span>
        <button type="button" onClick={() => { void navigator.clipboard.writeText(code).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1200); }).catch(() => setCopied(false)); }} className="flex items-center gap-1.5 rounded px-1.5 py-1 hover:bg-white/10">{copied ? <Check size={12} /> : <Copy size={12} />}{copied ? "Copied" : "Copy code"}</button>
      </div>
      <pre className="overflow-x-auto p-4 text-[12px] leading-6"><code>{pieces.map((piece, index) => {
        if (!piece) return null;
        const token = piece.match(/^(?:["'`]|\/\/|#)/) ? "text-emerald-400" : /^(?:true|false|null)$/.test(piece) ? "text-amber-400" : /^\d/.test(piece) ? "text-orange-300" : /^(?:async|await|break|case|catch|class|const|continue|def|else|elif|export|extends|for|from|function|if|import|in|interface|let|new|print|return|self|static|throw|try|type|var|while|yield|public|private|void|int|string|boolean)$/.test(piece) ? "text-violet-400" : "";
        return <span key={index} className={token}>{piece}</span>;
      })}</code></pre>
    </div>
  );
}
