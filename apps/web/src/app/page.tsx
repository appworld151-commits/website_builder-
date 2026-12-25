"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, ChevronDown, CircleHelp, Command,
  FilePlus2, FolderKanban, Globe2, LayoutTemplate, LifeBuoy, Moon,
  MoreHorizontal, Plus, Search, Settings2, Sparkles, Sun, WandSparkles,
  Layers3, ExternalLink, Clock3, PanelLeftClose
} from "lucide-react";

type Project = { id: number; name: string; type: string; updated: string; status: "Draft" | "Published"; color: string };

const starterProjects: Project[] = [
  { id: 1, name: "Studio Atelier", type: "Portfolio", updated: "Edited 12 minutes ago", status: "Draft", color: "from-violet-500 to-indigo-500" },
  { id: 2, name: "Northstar Coffee", type: "Business", updated: "Edited yesterday", status: "Published", color: "from-amber-500 to-orange-500" },
  { id: 3, name: "Forma Interiors", type: "Storefront", updated: "Edited 3 days ago", status: "Draft", color: "from-cyan-500 to-blue-500" },
];

const templates = [
  { name: "Creative portfolio", category: "Portfolio", tone: "from-violet-500/30 to-fuchsia-500/10" },
  { name: "Modern agency", category: "Business", tone: "from-cyan-500/30 to-blue-500/10" },
  { name: "Digital storefront", category: "Commerce", tone: "from-amber-500/30 to-rose-500/10" },
];

export default function Dashboard() {
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("Overview");
  const [projects, setProjects] = useState(starterProjects);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLanguage, setAiLanguage] = useState("English");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [generatedSite, setGeneratedSite] = useState<null | { title: string; description: string; sections: { type: string; heading: string; body: string; button_text?: string | null }[] }>(null);

  const filtered = useMemo(() => projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase())), [projects, query]);
  const shell = dark ? "bg-[#090b14] text-slate-100" : "bg-slate-50 text-slate-900";
  const panel = dark ? "border-white/[.08] bg-white/[.035]" : "border-slate-200 bg-white";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const field = dark ? "border-white/10 bg-white/[.04] text-white placeholder:text-slate-500" : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400";

  function createProject() {
    const name = newName.trim();
    if (!name) return;
    setProjects([{ id: Date.now(), name, type: "Blank website", updated: "Created just now", status: "Draft", color: "from-indigo-500 to-cyan-500" }, ...projects]);
    setNewName("");
    setShowCreate(false);
    setActive("Projects");
    setNotice("Your new project is ready to edit.");
  }

  const nav = [
    { label: "Overview", icon: LayoutTemplate },
    { label: "Projects", icon: FolderKanban },
    { label: "Templates", icon: Layers3 },
    { label: "AI Website", icon: Sparkles },
  ];

  return (
    <main className={`min-h-screen ${shell} transition-colors duration-300`}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 right-[-5rem] h-[34rem] w-[34rem] rounded-full bg-indigo-600/10 blur-[120px]" />
        <div className="absolute bottom-[-18rem] left-[25%] h-[30rem] w-[30rem] rounded-full bg-cyan-500/[.07] blur-[120px]" />
      </div>
      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        <aside className={`fixed inset-y-0 left-0 z-30 flex w-[250px] flex-col border-r p-5 transition-transform lg:static lg:translate-x-0 ${panel} ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center gap-3 px-1">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-glow"><Command size={20} /></div>
            <div><div className="text-[15px] font-bold tracking-wide">APP WORLD <span className="text-indigo-400">SORIX</span></div><div className={`text-[10px] tracking-[.22em] ${muted}`}>WEBSITE STUDIO</div></div>
          </div>
          <button onClick={() => setShowCreate(true)} className="mt-9 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"><Plus size={17} /> Create new website</button>
          <div className={`mb-3 mt-9 px-2 text-[10px] font-bold uppercase tracking-[.2em] ${muted}`}>Workspace</div>
          <nav className="space-y-1">
            {nav.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setActive(label); setMobileNav(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${active === label ? (dark ? "bg-indigo-500/15 text-indigo-300" : "bg-indigo-50 text-indigo-700") : `${muted} hover:bg-white/[.06] hover:text-current`}`}><Icon size={17} />{label}{label === "AI Website" && <span className="ml-auto rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-300">AI</span>}</button>)}
          </nav>
          <div className={`mb-3 mt-9 px-2 text-[10px] font-bold uppercase tracking-[.2em] ${muted}`}>Manage</div>
          <nav className="space-y-1">
            {[["Domains", Globe2], ["Analytics", Activity], ["Settings", Settings2]].map(([label, Icon]) => <button key={label as string} onClick={() => { setActive(label as string); setMobileNav(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${muted} transition hover:bg-white/[.06] hover:text-current`}><Icon size={17} />{label as string}</button>)}
          </nav>
          <div className="mt-auto rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-cyan-500/[.06] p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold"><WandSparkles size={15} className="text-indigo-400" /> Sorix AI</div>
            <p className={`text-xs leading-5 ${muted}`}>Turn your idea into a website. Describe what you want to create.</p>
            <button onClick={() => setActive("AI Website")} className="mt-3 text-xs font-semibold text-indigo-400 hover:text-indigo-300">Explore AI builder <ArrowUpRight size={13} className="inline" /></button>
          </div>
          <div className={`mt-5 flex items-center gap-3 border-t pt-4 ${dark ? "border-white/10" : "border-slate-200"}`}>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-xs font-bold text-white">AW</div>
            <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">App World</div><div className={`text-[10px] ${muted}`}>Free workspace</div></div>
            <MoreHorizontal size={17} className={muted} />
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className={`sticky top-0 z-20 flex h-[72px] items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 ${dark ? "border-white/[.07] bg-[#090b14]/80" : "border-slate-200 bg-white/80"}`}>
            <div className="flex items-center gap-3"><button onClick={() => setMobileNav(!mobileNav)} className="rounded-lg p-2 hover:bg-white/10 lg:hidden"><PanelLeftClose size={18} /></button><div className={`hidden items-center gap-2 text-xs sm:flex ${muted}`}>Workspace <span>/</span> <span className="font-semibold text-current">{active}</span></div><div className="text-sm font-semibold sm:hidden">{active}</div></div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`hidden items-center gap-2 rounded-xl border px-3 py-2 md:flex ${field}`}><Search size={15} className={muted} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects..." className="w-36 bg-transparent text-xs outline-none" /></div>
              <button onClick={() => setDark(!dark)} title="Toggle theme" className={`rounded-xl border p-2.5 transition hover:scale-105 ${field}`}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
              <button title="Notifications" onClick={() => setNotice("You're all caught up.")} className={`rounded-xl border p-2.5 ${field}`}><Bell size={16} /></button>
              <button onClick={() => setActive("Settings")} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${field}`}><div className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">A</div><span className="hidden text-xs sm:inline">Account</span><ChevronDown size={13} /></button>
            </div>
          </header>

          <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10">
            {notice && <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-400">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
            <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div><div className={`mb-2 flex items-center gap-2 text-xs ${muted}`}><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> YOUR CREATIVE WORKSPACE</div><h1 className="text-3xl font-semibold tracking-tight sm:text-[38px]">Good to see you<span className="text-indigo-400">.</span></h1><p className={`mt-2 text-sm ${muted}`}>Build something remarkable. Your next idea starts here.</p></div>
              <button onClick={() => setShowCreate(true)} className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100"><FilePlus2 size={16} /> New project</button>
            </div>

            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Total projects", value: String(projects.length), detail: "+1 this month", icon: FolderKanban },
                { label: "Published websites", value: String(projects.filter(p => p.status === "Published").length), detail: "Ready for visitors", icon: Globe2 },
                { label: "Workspace activity", value: "Active", detail: "Your studio is ready", icon: Activity },
              ].map(({ label, value, detail, icon: Icon }) => <div key={label} className={`rounded-2xl border p-5 ${panel}`}><div className="flex items-center justify-between"><span className={`text-xs ${muted}`}>{label}</span><Icon size={17} className="text-indigo-400" /></div><div className="mt-4 text-2xl font-semibold">{value}</div><div className={`mt-1 text-[11px] ${muted}`}>{detail}</div></div>)}
            </div>

            {active === "AI Website" ? (
              <div className="space-y-5">
                <div className={`rounded-3xl border p-6 sm:p-8 ${panel}`}>
                  <div className="mb-5 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500"><Sparkles size={21}/></div><div><div className="text-xs font-bold uppercase tracking-[.18em] text-indigo-400">SORIX AI BUILDER · PHASE 2</div><h2 className="mt-1 text-2xl font-semibold">Turn your idea into a website</h2></div></div>
                  <p className={`mb-5 text-sm ${muted}`}>Describe your website. Gemini will create a structured page plan that you can preview and refine.</p>
                  <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} maxLength={3000} placeholder="Example: Create a clean, modern website for a local photography studio. Include a hero, services, about section, and contact details..." className={`min-h-36 w-full resize-y rounded-2xl border p-4 text-sm outline-none focus:border-indigo-400 ${field}`}/>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><label className={`flex items-center gap-2 text-xs ${muted}`}>Content language <select value={aiLanguage} onChange={e => setAiLanguage(e.target.value)} className={`rounded-lg border px-3 py-2 outline-none ${field}`}><option>English</option><option>Sorani Kurdish</option><option>Arabic</option><option>Japanese</option></select></label><button disabled={aiLoading || aiPrompt.trim().length < 10} onClick={async () => { setAiLoading(true); setAiError(""); setGeneratedSite(null); try { const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"; const response = await fetch(`${base.replace(/\/$/, "")}/api/ai/generate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: aiPrompt, language: aiLanguage }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.detail || "Could not generate the website."); setGeneratedSite(payload); } catch (err) { setAiError(err instanceof Error ? err.message : "Something went wrong."); } finally { setAiLoading(false); } }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"><Sparkles size={16}/>{aiLoading ? "Generating..." : "Generate website"}</button></div>
                  {aiError && <div className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{aiError}</div>}
                </div>
                {generatedSite && <div className={`rounded-3xl border p-6 sm:p-8 ${panel}`}><div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-emerald-400">AI PREVIEW · CONTENT STRUCTURE</div><h3 className="mt-2 text-2xl font-semibold">{generatedSite.title}</h3><p className={`mt-2 max-w-2xl text-sm ${muted}`}>{generatedSite.description}</p></div><button onClick={() => { setAiPrompt(`Improve this website: ${generatedSite.title}. ${generatedSite.description}`); setGeneratedSite(null); }} className={`rounded-xl border px-3 py-2 text-xs ${field}`}>Refine prompt</button></div><div className="grid gap-3 md:grid-cols-2">{generatedSite.sections.map((section,index) => <article key={index} className={`rounded-2xl border p-5 ${dark ? "border-white/10 bg-black/15" : "border-slate-200 bg-slate-50"}`}><div className="mb-3 flex items-center justify-between"><span className="rounded-md bg-indigo-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">{section.type}</span><span className={`text-[10px] ${muted}`}>SECTION {index+1}</span></div><h4 className="text-lg font-semibold">{section.heading}</h4><p className={`mt-2 text-sm leading-6 ${muted}`}>{section.body}</p>{section.button_text && <span className="mt-4 inline-block rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white">{section.button_text}</span>}</article>)}</div><p className={`mt-5 text-xs ${muted}`}>This is a safe structured preview. Visual drag-and-drop editing and publishing are coming in the next phase.</p></div>}
              </div>
            ) : active === "Templates" ? (
              <div><div className="mb-4"><h2 className="text-lg font-semibold">Start with a template</h2><p className={`mt-1 text-xs ${muted}`}>Choose a direction for your next website.</p></div><div className="grid gap-4 md:grid-cols-3">{templates.map(t => <button key={t.name} onClick={() => { setNewName(t.name); setShowCreate(true); }} className={`overflow-hidden rounded-2xl border text-left transition hover:-translate-y-1 ${panel}`}><div className={`sorix-grid h-36 bg-gradient-to-br ${t.tone} p-4`}><div className="h-full rounded-xl border border-white/20 bg-slate-950/30 p-3"><div className="h-2 w-16 rounded bg-white/70" /><div className="mt-5 h-3 w-3/4 rounded bg-white/70" /><div className="mt-2 h-2 w-1/2 rounded bg-white/30" /><div className="mt-4 h-5 w-16 rounded bg-white/60" /></div></div><div className="p-4"><div className="font-semibold">{t.name}</div><div className={`mt-1 text-xs ${muted}`}>{t.category}</div></div></button>)}</div></div>
            ) : (
              <div><div className="mb-4 flex items-end justify-between"><div><h2 className="text-lg font-semibold">{active === "Projects" ? "All projects" : "Your projects"}</h2><p className={`mt-1 text-xs ${muted}`}>Pick up where you left off.</p></div><button onClick={() => setShowCreate(true)} className="text-xs font-semibold text-indigo-400">View all <ArrowUpRight size={13} className="inline" /></button></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(p => <article key={p.id} className={`group overflow-hidden rounded-2xl border transition hover:-translate-y-1 hover:shadow-glow ${panel}`}><div className={`sorix-grid relative h-40 bg-gradient-to-br ${p.color} p-5`}><div className="absolute inset-5 rounded-xl border border-white/20 bg-slate-950/25 p-4 backdrop-blur-sm"><div className="h-2 w-20 rounded bg-white/80" /><div className="mt-5 h-4 w-3/4 rounded bg-white/80" /><div className="mt-2 h-2 w-1/2 rounded bg-white/40" /><div className="mt-4 h-6 w-16 rounded bg-white/70" /></div><button onClick={() => setNotice(`${p.name}: project actions will be available with the editor phase.`)} className="absolute right-3 top-3 rounded-lg bg-black/25 p-2 text-white opacity-0 transition group-hover:opacity-100"><MoreHorizontal size={16} /></button></div><div className="p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-semibold">{p.name}</h3><p className={`mt-1 text-[11px] ${muted}`}>{p.type} · {p.updated}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${p.status === "Published" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{p.status}</span></div><div className={`mt-4 flex items-center justify-between border-t pt-3 ${dark ? "border-white/[.07]" : "border-slate-100"}`}><span className={`text-[10px] ${muted}`}>APP WORLD SORIX</span><button onClick={() => setNotice(`The visual editor for “${p.name}” is planned for Phase 2.`)} className="flex items-center gap-1 text-xs font-semibold text-indigo-400">Open editor <ExternalLink size={12} /></button></div></div></article>)}</div>{filtered.length === 0 && <div className={`rounded-2xl border p-10 text-center text-sm ${panel} ${muted}`}>No projects match your search.</div>}</div>
            )}

            <div className={`mt-10 flex flex-col justify-between gap-3 border-t pt-5 text-[11px] sm:flex-row ${dark ? "border-white/[.07]" : "border-slate-200"} ${muted}`}><span>© 2026 App World Sorix. Crafted for your next idea.</span><div className="flex gap-5"><button onClick={() => setNotice("Help center will be added in a future phase.")} className="flex items-center gap-1"><CircleHelp size={13} /> Help center</button><button onClick={() => setNotice("System status: Phase 1 frontend demo is running locally.")} className="flex items-center gap-1"><LifeBuoy size={13} /> System status</button><span className="flex items-center gap-1"><Clock3 size={13} /> Phase 1</span></div></div>
          </div>
        </section>
      </div>

      {showCreate && <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm" onClick={() => setShowCreate(false)}><div onClick={e => e.stopPropagation()} className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${dark ? "border-white/10 bg-[#111522]" : "border-slate-200 bg-white"}`}><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Create a website</h2><button onClick={() => setShowCreate(false)} className={`rounded-lg p-2 ${muted}`}>✕</button></div><p className={`mt-2 text-xs ${muted}`}>Give your project a name. You can change it later.</p><input autoFocus value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && createProject()} placeholder="e.g. My creative portfolio" className={`mt-5 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-indigo-400 ${field}`} /><div className="mt-5 flex justify-end gap-2"><button onClick={() => setShowCreate(false)} className={`rounded-xl px-4 py-2.5 text-sm ${muted}`}>Cancel</button><button onClick={createProject} disabled={!newName.trim()} className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Create project</button></div></div></div>}
    </main>
  );
}
