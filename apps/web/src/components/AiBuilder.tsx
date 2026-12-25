"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, LoaderCircle, Monitor, RefreshCw, Smartphone, Sparkles, TriangleAlert } from "lucide-react";

type Section = { type: "hero" | "features" | "about" | "contact" | "footer"; heading: string; body: string; button_text?: string | null };
type Site = { title: string; description: string; sections: Section[] };
type Brief = { prompt: string; language: string };

const languages = [
  { name: "English", code: "en", dir: "ltr" },
  { name: "Sorani Kurdish", code: "ckb", dir: "rtl" },
  { name: "Arabic", code: "ar", dir: "rtl" },
  { name: "Japanese", code: "ja", dir: "ltr" },
] as const;

const REQUEST_TIMEOUT_MS = 90_000;

// Next.js inlines NEXT_PUBLIC_* at build time. The localhost fallback is for `npm run dev` only.
const apiBase = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8000"
    : "https://websitebuilder-production-f80a9ce9.up.railway.app")
).replace(/\/+$/, "");

async function requestSite(brief: Brief): Promise<Site> {
  if (!apiBase) throw new Error("The builder has no backend address. Set NEXT_PUBLIC_API_URL and rebuild the web app.");
  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/ai/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(brief),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") throw new Error("Generation took too long. Please try again.");
    throw new Error("Could not reach the AI service. Check your connection and try again.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    // FastAPI sends a string for its own errors and a list for validation errors.
    const detail = payload?.detail;
    const message = Array.isArray(detail) ? detail.map((item: { msg?: string }) => item.msg).join(". ") : detail;
    throw new Error(message || `Could not generate the website (HTTP ${response.status}).`);
  }
  if (!payload || !Array.isArray(payload.sections)) throw new Error("The AI service returned an unexpected response.");
  return payload as Site;
}

async function improveText(text: string, instruction: string, language: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/ai/improve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, instruction, language }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") throw new Error("The text improvement took too long. Please try again.");
    throw new Error("Could not reach the AI service. Check your connection and try again.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = payload?.detail;
    const message = Array.isArray(detail) ? detail.map((item: { msg?: string }) => item.msg).join(". ") : detail;
    throw new Error(message || `Could not improve the text (HTTP ${response.status}).`);
  }
  if (!payload || typeof payload.text !== "string") throw new Error("The AI service returned an unexpected response.");
  return payload.text;
}

export default function AiBuilder({ dark, panel, muted, field, preferredLanguage }: { dark: boolean; panel: string; muted: string; field: string; preferredLanguage: string }) {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState(preferredLanguage);

  useEffect(() => {
    if (languages.some(item => item.name === preferredLanguage)) setLanguage(preferredLanguage);
  }, [preferredLanguage]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<null | { site: Site; brief: Brief; version: number }>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [mode, setMode] = useState<"generate" | "improve">("generate");
  const [sourceText, setSourceText] = useState("");
  const [instruction, setInstruction] = useState("");
  const [improvedText, setImprovedText] = useState("");
  const [history, setHistory] = useState<Array<{ text: string; instruction: string }>>([]);

  const canGenerate = !loading && prompt.trim().length >= 10;
  const canImprove = !loading && sourceText.trim().length > 0 && instruction.trim().length >= 3;

  async function generate(brief: Brief) {
    setLoading(true);
    setError("");
    try {
      const site = await requestSite(brief);
      setResult(previous => ({ site, brief, version: (previous?.version ?? 0) + 1 }));
    } catch (err) {
      // The last good preview stays on screen.
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function improve() {
    setLoading(true);
    setError("");
    try {
      const text = await improveText(sourceText.trim(), instruction.trim(), language);
      setImprovedText(text);
      setHistory(previous => [{ text, instruction: instruction.trim() }, ...previous].slice(0, 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={e => {
          e.preventDefault();
          if (mode === "generate" && canGenerate) generate({ prompt: prompt.trim(), language });
          if (mode === "improve" && canImprove) improve();
        }}
        className={`rounded-3xl border p-5 sm:p-8 ${panel}`}
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white"><Sparkles size={21} /></div>
          <div><div className="text-xs font-bold uppercase tracking-[.18em] text-indigo-400">SORIX AI BUILDER · PHASE 3</div><h2 className="mt-1 text-xl font-semibold sm:text-2xl">{mode === "generate" ? "Turn your idea into a website" : "Improve existing text"}</h2></div>
        </div>
        <div className="mb-5 flex gap-2">
          <button type="button" onClick={() => { setMode("generate"); setError(""); }} className={`rounded-lg border px-3 py-2 text-xs ${mode === "generate" ? "border-indigo-400 bg-indigo-500/15 text-indigo-400" : field}`}>Generate website</button>
          <button type="button" onClick={() => { setMode("improve"); setError(""); }} className={`rounded-lg border px-3 py-2 text-xs ${mode === "improve" ? "border-indigo-400 bg-indigo-500/15 text-indigo-400" : field}`}>Improve text</button>
        </div>
        {mode === "generate" ? (
          <>
            <p className={`mb-5 text-sm ${muted}`}>Describe your website. Gemini will create a structured page that you can preview and regenerate.</p>
            <label htmlFor="ai-prompt" className="sr-only">Website description</label>
            <textarea id="ai-prompt" value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={3000} placeholder="Example: Create a clean, modern website for a local photography studio. Include a hero, services, about section, and contact details..." className={`min-h-36 w-full resize-y rounded-2xl border p-4 text-base outline-none focus:border-indigo-400 sm:text-sm ${field}`} />
            <div className={`mt-1 flex justify-between text-[11px] ${muted}`}><span>{prompt.trim().length < 10 ? "Write at least 10 characters." : ""}</span><span>{prompt.length}/3000</span></div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`text-xs ${muted}`}>Text to improve
              <textarea value={sourceText} onChange={e => setSourceText(e.target.value)} maxLength={5000} placeholder="Paste or type the text you want to improve..." className={`mt-2 min-h-36 w-full resize-y rounded-xl border p-3 text-sm ${field}`} />
            </label>
            <label className={`text-xs ${muted}`}>Editing instruction
              <textarea value={instruction} onChange={e => setInstruction(e.target.value)} maxLength={500} placeholder="Example: Make it warmer, shorter, and more persuasive." className={`mt-2 min-h-36 w-full resize-y rounded-xl border p-3 text-sm ${field}`} />
            </label>
          </div>
        )}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className={`flex items-center justify-between gap-2 text-xs sm:justify-start ${muted}`}>Content language
            <select value={language} onChange={e => setLanguage(e.target.value)} className={`rounded-lg border px-3 py-2 outline-none ${field} ${dark ? "[&>option]:bg-[#111522]" : ""}`}>{languages.map(l => <option key={l.name}>{l.name}</option>)}</select>
          </label>
          <button type="submit" disabled={mode === "generate" ? !canGenerate : !canImprove} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {loading ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? "Working..." : mode === "generate" ? "Generate website" : "Improve text"}
          </button>
        </div>
        <div aria-live="polite">
          {loading && <div className="mt-4 flex items-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-400"><LoaderCircle size={16} className="shrink-0 animate-spin" />Sorix AI is working. This can take a few seconds.</div>}
          {!loading && !error && mode === "generate" && result && <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500"><CheckCircle2 size={16} className="shrink-0" />Website generated (version {result.version}). See the preview below.</div>}
          {!loading && !error && mode === "improve" && improvedText && <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500"><CheckCircle2 size={16} className="mt-0.5 shrink-0" />Text improved. The latest result is shown below.</div>}
          {!loading && error && <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-400"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{error}</div>}
        </div>
        {mode === "improve" && improvedText && (
          <div className="mt-5 rounded-xl border border-white/10 p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-400">Improved result</div>
            <p className="whitespace-pre-wrap text-sm leading-7">{improvedText}</p>
          </div>
        )}
        {mode === "improve" && history.length > 1 && (
          <div className="mt-4 text-xs">
            <span className={muted}>Recent edits: {history.length}</span>
          </div>
        )}
      </form>

      {result && <div className={`rounded-3xl border p-3 sm:p-6 ${panel}`} aria-busy={loading}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-2 sm:px-0">
          <div className="text-xs font-bold uppercase tracking-[.18em] text-emerald-500">Live preview · {result.brief.language}</div>
          <div className="flex items-center gap-2">
            <div className="hidden gap-1 sm:flex">
              {([["desktop", Monitor], ["mobile", Smartphone]] as const).map(([name, Icon]) => <button key={name} type="button" title={`${name} preview`} aria-pressed={device === name} onClick={() => setDevice(name)} className={`rounded-lg border p-2 ${device === name ? "border-indigo-400 bg-indigo-500/15 text-indigo-400" : field}`}><Icon size={15} /></button>)}
            </div>
            <button type="button" disabled={loading} onClick={() => generate(result.brief)} className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${field}`}><RefreshCw size={14} className={loading ? "animate-spin" : ""} />Regenerate</button>
          </div>
        </div>
        <SitePreview key={result.version} site={result.site} language={result.brief.language} narrow={device === "mobile"} dimmed={loading} />
        <p className={`mt-4 px-2 text-xs sm:px-0 ${muted}`}>This is a safe structured preview; its buttons are not active. Visual editing and publishing are coming in a later phase.</p>
      </div>}
    </div>
  );
}

// Model text is rendered only as React text nodes, never as HTML.
function SitePreview({ site, language, narrow, dimmed }: { site: Site; language: string; narrow: boolean; dimmed: boolean }) {
  const { code, dir } = languages.find(l => l.name === language) ?? languages[0];
  // Container queries are not configured, so the narrow view is chosen explicitly.
  const columns = narrow ? "" : "md:grid-cols-[1fr_1.4fr]";

  return (
    <div lang={code} dir={dir} className={`mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 transition-all [overflow-wrap:anywhere] ${narrow ? "max-w-[390px]" : "max-w-full"} ${dimmed ? "opacity-50" : ""}`}>
      <div className="border-b border-slate-200 px-5 py-4 text-sm font-bold">{site.title}</div>
      {site.sections.map((section, index) => {
        const button = section.button_text && <span className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">{section.button_text}</span>;
        if (section.type === "hero") return (
          <section key={index} className={`bg-gradient-to-br from-indigo-50 via-violet-50 to-cyan-50 px-5 text-center ${narrow ? "py-12" : "py-12 sm:px-10 sm:py-20"}`}>
            <h3 className={`mx-auto max-w-3xl font-bold leading-tight ${narrow ? "text-3xl" : "text-3xl sm:text-5xl"}`}>{section.heading}</h3>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600">{section.body}</p>
            {button}
          </section>
        );
        if (section.type === "footer") return (
          <footer key={index} className="bg-slate-900 px-5 py-8 text-center text-white">
            <h3 className="font-semibold">{section.heading}</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-300">{section.body}</p>
            {button}
          </footer>
        );
        return (
          <section key={index} className={`grid gap-3 border-t border-slate-100 px-5 py-10 ${columns} ${narrow ? "" : "sm:px-10 md:gap-10"} ${section.type === "contact" ? "bg-slate-50" : ""}`}>
            <h3 className="text-2xl font-semibold leading-snug">{section.heading}</h3>
            <div><p className="leading-7 text-slate-600">{section.body}</p>{button}</div>
          </section>
        );
      })}
    </div>
  );
}
